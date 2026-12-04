import React, { Component } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store";
import { loadUser } from "./actions/authActions";
import ErrorBoundary from "./components/ErrorBoundary";
import "./App.css";
import { ThemeProvider, StyledEngineProvider } from "@mui/material/styles";
import theme from "./theme";

import Content from "./components/Content";
import EmbeddedBlockly from "./components/EmbeddedBlockly";
import DocsEmbeddedBlockly from "./components/DocsEmbeddedBlockly";
import RouteHandler from "./components/RouteHandler";
import { setCompiler } from "./actions/generalActions";
import BasicEmbedded from "./components/BasicBlockly/BasicEmbedded";
import BasicPage from "./components/Pages/Basic/BasicPage";
import BasicWithSerial from "./components/Pages/Basic/BasicWithSerial";
import BasicEmbeddedProject from "./components/Pages/Basic/BasicEmbeddedProject";

class App extends Component {
  componentDidMount() {
    const token = localStorage.getItem("token");
    if (token) {
      store.dispatch(loadUser());
    }

    store.dispatch(setCompiler(import.meta.env.VITE_INITIAL_COMPILER_URL));
  }

  render() {
    return (
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={theme}>
          <Provider store={store}>
            <BrowserRouter>
              <RouteHandler />
              <ErrorBoundary>
                <Routes>
                  <Route
                    path="/embedded/share/:shareId"
                    element={<EmbeddedBlockly />}
                  />
                  <Route
                    path="/embedded/docs"
                    element={<DocsEmbeddedBlockly />}
                  />
                  <Route path="/embedded" element={<EmbeddedBlockly />} />
                  <Route path="/embeddedbasic" element={<BasicPage />} />
                  <Route
                    path="/embeddedbasic/:id"
                    element={<BasicEmbeddedProject />}
                  />
                  <Route path="/*" element={<Content />} />
                </Routes>
              </ErrorBoundary>
            </BrowserRouter>
          </Provider>
        </ThemeProvider>
      </StyledEngineProvider>
    );
  }
}

export default App;
