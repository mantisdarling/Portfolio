"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Isolates WebGL / Three.js runtime exceptions so a GPU context failure
 * leaves the button's chrome preview and interactions available.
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
    return this.state.hasError ? null : this.props.children;
  }
}
