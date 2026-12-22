import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { SiteSettingsProvider } from './SiteSettingsContext';
import { ConsentProvider } from './ConsentContext';
import { router } from './router';

export function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <ConsentProvider>
          <RouterProvider router={router} />
        </ConsentProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}
