"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  size?: number;
}

interface State {
  hasError: boolean;
}

/**
 * Isolates WebGL / Three.js runtime exceptions so a GPU context failure
 * degrades gracefully to a CSS chrome orb instead of crashing the page.
 */
export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[WebGLErrorBoundary] Fallback to CSS chrome orb:", error, info);
  }

  render() {
    if (this.state.hasError) {
      const size = this.props.size ?? 64;
      return (
        <div
          style={{ width: size, height: size }}
          className="metal-orb shrink-0 rounded-full border border-white/70"
          aria-hidden="true"
        />
      );
    }
    return this.props.children;
  }
}
