import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Aviapages API Tier1 Monthly Limits
 */
const TIER1_LIMITS = {
  quoteRequest: 90,
  aircraft: 300, // Aircraft/Company/MRO/FBO combined
  flightCalculator: 600, // Flight/Price Calculator/Charter Search/Price combined
  emptyLeg: 3000, // Airport/Empty Leg/NOTAM/METAR/TAF combined
  aircraftProfile: 6000, // Aircraft Type/Class/Profile/Country/City combined
};

/**
 * Warning thresholds (percentage of limit)
 */
const WARNING_THRESHOLDS = {
  yellow: 0.7, // 70%
  orange: 0.85, // 85%
  red: 0.95, // 95%
};

export type EndpointCategory =
  | "quoteRequest"
  | "aircraft"
  | "flightCalculator"
  | "emptyLeg"
  | "aircraftProfile";

interface UsageStats {
  count: number;
  lastReset: string; // ISO date string
  month: string; // YYYY-MM format
}

interface ApiUsageData {
  quoteRequest: UsageStats;
  aircraft: UsageStats;
  flightCalculator: UsageStats;
  emptyLeg: UsageStats;
  aircraftProfile: UsageStats;
}

const STORAGE_KEY = "aviapages_api_usage";

/**
 * Get current month in YYYY-MM format
 */
function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Initialize empty usage stats
 */
function createEmptyStats(): UsageStats {
  return {
    count: 0,
    lastReset: new Date().toISOString(),
    month: getCurrentMonth(),
  };
}

/**
 * Load usage data from storage
 */
async function loadUsageData(): Promise<ApiUsageData> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return {
        quoteRequest: createEmptyStats(),
        aircraft: createEmptyStats(),
        flightCalculator: createEmptyStats(),
        emptyLeg: createEmptyStats(),
        aircraftProfile: createEmptyStats(),
      };
    }

    const data: ApiUsageData = JSON.parse(stored);
    const currentMonth = getCurrentMonth();

    // Reset counts if we're in a new month
    Object.keys(data).forEach((key) => {
      const category = key as EndpointCategory;
      if (data[category].month !== currentMonth) {
        data[category] = createEmptyStats();
      }
    });

    return data;
  } catch (error) {
    console.warn("Error loading API usage data:", error);
    return {
      quoteRequest: createEmptyStats(),
      aircraft: createEmptyStats(),
      flightCalculator: createEmptyStats(),
      emptyLeg: createEmptyStats(),
      aircraftProfile: createEmptyStats(),
    };
  }
}

/**
 * Save usage data to storage
 */
async function saveUsageData(data: ApiUsageData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("Error saving API usage data:", error);
  }
}

/**
 * Check if we can make an API call for the given category
 */
export async function canMakeApiCall(category: EndpointCategory): Promise<{
  allowed: boolean;
  usage: number;
  limit: number;
  percentage: number;
  warningLevel: "none" | "yellow" | "orange" | "red";
}> {
  const data = await loadUsageData();
  const stats = data[category];
  const limit = TIER1_LIMITS[category];
  const usage = stats.count;
  const percentage = usage / limit;

  let warningLevel: "none" | "yellow" | "orange" | "red" = "none";
  if (percentage >= WARNING_THRESHOLDS.red) {
    warningLevel = "red";
  } else if (percentage >= WARNING_THRESHOLDS.orange) {
    warningLevel = "orange";
  } else if (percentage >= WARNING_THRESHOLDS.yellow) {
    warningLevel = "yellow";
  }

  return {
    allowed: usage < limit,
    usage,
    limit,
    percentage,
    warningLevel,
  };
}

/**
 * Increment usage counter for a category
 */
export async function trackApiCall(category: EndpointCategory): Promise<void> {
  const data = await loadUsageData();
  data[category].count += 1;
  await saveUsageData(data);

  // Log warning if approaching limit
  const { usage, limit, warningLevel } = await canMakeApiCall(category);
  if (warningLevel === "red") {
    console.warn(
      `🔴 API Usage Alert: ${category} at ${Math.round((usage / limit) * 100)}% (${usage}/${limit})`
    );
  } else if (warningLevel === "orange") {
    console.warn(
      `🟠 API Usage Warning: ${category} at ${Math.round((usage / limit) * 100)}% (${usage}/${limit})`
    );
  } else if (warningLevel === "yellow") {
    console.log(
      `🟡 API Usage Notice: ${category} at ${Math.round((usage / limit) * 100)}% (${usage}/${limit})`
    );
  }
}

/**
 * Get all usage stats
 */
export async function getAllUsageStats(): Promise<{
  [K in EndpointCategory]: {
    usage: number;
    limit: number;
    percentage: number;
    warningLevel: "none" | "yellow" | "orange" | "red";
  };
}> {
  const data = await loadUsageData();
  const stats: any = {};

  for (const category of Object.keys(TIER1_LIMITS) as EndpointCategory[]) {
    const limit = TIER1_LIMITS[category];
    const usage = data[category].count;
    const percentage = usage / limit;

    let warningLevel: "none" | "yellow" | "orange" | "red" = "none";
    if (percentage >= WARNING_THRESHOLDS.red) {
      warningLevel = "red";
    } else if (percentage >= WARNING_THRESHOLDS.orange) {
      warningLevel = "orange";
    } else if (percentage >= WARNING_THRESHOLDS.yellow) {
      warningLevel = "yellow";
    }

    stats[category] = {
      usage,
      limit,
      percentage,
      warningLevel,
    };
  }

  return stats;
}

/**
 * Reset all usage stats (for testing or manual reset)
 */
export async function resetUsageStats(): Promise<void> {
  const data: ApiUsageData = {
    quoteRequest: createEmptyStats(),
    aircraft: createEmptyStats(),
    flightCalculator: createEmptyStats(),
    emptyLeg: createEmptyStats(),
    aircraftProfile: createEmptyStats(),
  };
  await saveUsageData(data);
  console.log("API usage stats reset");
}

/**
 * Get user-friendly message based on usage level
 */
export function getUsageMessage(
  category: EndpointCategory,
  usage: number,
  limit: number,
  warningLevel: "none" | "yellow" | "orange" | "red"
): string {
  const remaining = limit - usage;
  const percentage = Math.round((usage / limit) * 100);

  if (warningLevel === "red") {
    return `API limit nearly reached (${usage}/${limit} - ${percentage}%). Consider upgrading plan.`;
  } else if (warningLevel === "orange") {
    return `API usage high (${usage}/${limit} - ${percentage}%). ${remaining} calls remaining this month.`;
  } else if (warningLevel === "yellow") {
    return `API usage at ${percentage}%. ${remaining} calls remaining this month.`;
  }

  return `${remaining} API calls remaining this month.`;
}
