import { createTabDrafts, TabDrafts } from '@/hooks/tabDrafts';
import { router } from '@/router';
import '@/styles/index.css';
import { RouterProvider } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <TabDrafts.Provider value={createTabDrafts()}>
        <RouterProvider router={router} />
      </TabDrafts.Provider>
    </MotionConfig>
  </StrictMode>,
);
