"use client";

import { Component, type ReactNode } from "react";
import IatsiErrorState from "./IatsiErrorState";

// El try/catch de un Server Component solo agarra errores mientras se
// buscan los datos (el await); si algo se rompe después, al dibujar la
// pantalla con esos datos (ej. un valor con una forma inesperada), eso
// pasa en el render de React y un try/catch común no lo detecta — hace
// falta un Error Boundary de verdad, por eso existe este componente.
export default class IatsiBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.error) return <IatsiErrorState detail={this.state.error} />;
    return this.props.children;
  }
}
