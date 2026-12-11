import { Route, Switch } from 'wouter'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Layout } from '@/components/Layout'
import Overview from '@/pages/Overview'
import Analytics from '@/pages/Analytics'
import Data from '@/pages/Data'
import Reports from '@/pages/Reports'
import Settings from '@/pages/Settings'

export default function App() {
  return (
    <ThemeProvider>
      <Switch>
        <Layout>
          <Route path="/" component={Overview} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/data" component={Data} />
          <Route path="/reports" component={Reports} />
          <Route path="/settings" component={Settings} />
        </Layout>
      </Switch>
    </ThemeProvider>
  )
}
