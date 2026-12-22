import "./style.css";

import { mountDemo } from "./components/Demo";
import { mountHero } from "./components/Hero";

const viewDemoButton = document.querySelector<HTMLButtonElement>("#view-demo");

viewDemoButton?.addEventListener("click", () => {
  document.querySelector("#app")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

mountHero();
mountDemo();
