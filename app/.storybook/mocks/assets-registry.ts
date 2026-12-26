// RN 0.88 removed @react-native/assets-registry, which react-native-svg's web build still
// imports. Storybook has no packager asset IDs, so an empty registry is sufficient.
export function registerAsset(): number {
    return 0;
}

export function getAssetByID(): undefined {
    return undefined;
}
