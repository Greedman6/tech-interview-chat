import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/chat-layout.tsx", [
    index("routes/home.tsx"),
    route("chat/:id", "routes/chat.tsx"),
  ]),
] satisfies RouteConfig;
