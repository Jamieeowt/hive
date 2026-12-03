import { Component } from "react";
import ErrorState from "./ErrorState";

export default class RouteErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Page failed to load:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="This page couldn't load"
          message="Please check your internet connection and try again."
          onRetry={() => window.location.reload()}
        />
      );
    }

    return this.props.children;
  }
}
