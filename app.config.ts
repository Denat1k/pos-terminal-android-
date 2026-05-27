import type { ConfigContext, ExpoConfig } from "expo/config";

function trimEnv(value: string | undefined): string {
  return value?.trim() ?? "";
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const supabaseUrl = trimEnv(process.env.EXPO_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = trimEnv(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

  return {
    ...config,
    name: "post-terminal",
    slug: "post-terminal",
    version: "1.0.0",
    platforms: ["android", "web"],
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "postterminal",
    userInterfaceStyle: "automatic",
    ios: {
      icon: "./assets/expo.icon",
    },
    android: {
      package: "ru.everest.postterminal",
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      predictiveBackGestureEnabled: false,
      permissions: ["INTERNET", "ACCESS_NETWORK_STATE"],
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      [
        "expo-build-properties",
        {
          android: {
            javaVersion: "17",
            // Только arm64 — реальные телефоны; x86/x86_64/-armv7 не собираем (минуты экономии)
            abiFilters: ["arm64-v8a"],
          },
        },
      ],
      "expo-router",
      "expo-secure-store",
      [
        "expo-splash-screen",
        {
          backgroundColor: "#208AEF",
          android: {
            image: "./assets/images/splash-icon.png",
            imageWidth: 76,
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      supabaseUrl,
      supabaseAnonKey,
      eas: {
        projectId: "a8ee9317-3f05-4da6-88a8-259fc1cbdb90",
      },
    },
  };
};
