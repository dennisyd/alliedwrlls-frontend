import { AppProviders } from './app/AppProviders.tsx';
import { AppRouter } from './app/AppRouter.tsx';

const App = () => (
  <AppProviders>
    <AppRouter />
  </AppProviders>
);

export default App;
