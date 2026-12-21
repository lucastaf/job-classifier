import { defineConfig } from "@stackflow/config";
import { stackflow } from "@stackflow/react";
import Home from "@/layout/screens/home";
import NewJob from "@/layout/screens/new-job";
import { basicRendererPlugin } from "@stackflow/plugin-renderer-basic";
import { basicUIPlugin } from "@stackflow/plugin-basic-ui";


const config = defineConfig({
  activities: [{ name: "HOME" }, { name: "NEW JOB" }],
  initialActivity: () => "HOME",
  transitionDuration: 0,
});

export const { Stack } = stackflow({
  config,
  components: {
    HOME: Home,
    "NEW JOB": NewJob,
  },
  plugins: [
    basicRendererPlugin(),
    basicUIPlugin({
      theme: "cupertino",
    }),
  ],
});
