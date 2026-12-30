export default function manifest() {
  return {
    name: "Hemora — Every drop finds its way",
    short_name: "Hemora",
    description:
      "A community-powered blood donation network connecting donors, volunteers and recipients across Bangladesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6f0",
    theme_color: "#6f1d2b",
    categories: ["health", "medical", "social"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
