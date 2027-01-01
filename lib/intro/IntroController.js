// IntroController.js — Lifecycle controller (start, pause, resume, replay, skip, cleanup)

import { CinematicIntro } from "./CinematicIntro";

export class IntroController {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.instance = null;
    this.state = "idle";
  }

  start() {
    this.destroy();
    this.state = "playing";
    this.instance = new CinematicIntro(this.canvas, {
      ...this.callbacks,
      onComplete: () => {
        this.state = "completed";
        if (this.callbacks.onComplete) this.callbacks.onComplete();
      },
    });
    this.instance.start();
  }

  pause() {
    if (this.instance && this.state === "playing") {
      this.instance.pause();
      this.state = "paused";
    }
  }

  resume() {
    if (this.instance && this.state === "paused") {
      this.instance.resume();
      this.state = "playing";
    }
  }

  replay() {
    this.start();
  }

  skip() {
    if (this.instance) {
      this.state = "completed";
      this.instance.skip();
    }
  }

  getState() {
    return this.state;
  }

  destroy() {
    if (this.instance) {
      this.instance.destroy();
      this.instance = null;
    }
    this.state = "idle";
  }
}
