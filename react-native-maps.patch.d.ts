// Type patch for react-native-maps React 19 compatibility
// This suppresses type errors in the library while maintaining runtime functionality
declare module "react-native-maps/src/createFabricMap" {
  import type { ComponentType } from "react";
  export default function createFabricMap(config: any): ComponentType<any>;
}
