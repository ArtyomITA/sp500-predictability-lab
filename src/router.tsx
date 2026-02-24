import React from 'react';
import { RouteObject, useRoutes } from 'react-router-dom';
import Home from './sections/Home';
import Admin from './sections/Admin';
import News from './sections/News';
import Glossary from './sections/Glossary';
import Dataset from './sections/Dataset';
import TestApis from './sections/TestApis';

const routes: RouteObject[] = [
  { path: '/', element: <Home /> },
  { path: '/admin', element: <Admin /> },
  { path: '/news', element: <News /> },
  { path: '/glossary', element: <Glossary /> },
  { path: '/dataset', element: <Dataset /> },
  { path: '/testapi', element: <TestApis /> },
];

export default function AppRoutes() {
  return useRoutes(routes);
}
