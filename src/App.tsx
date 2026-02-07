import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Dumbbell, Users, Calendar } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Dumbbell className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">FitManager</h1>
          </div>
          <p className="text-muted-foreground">
            Fitness coaching platform - Coming soon
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle>Client Management</CardTitle>
              </div>
              <CardDescription>
                Manage your clients and track their progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">View Clients</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                <CardTitle>Programs</CardTitle>
              </div>
              <CardDescription>
                Create and manage workout programs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full">
                Create Program
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle>Schedule</CardTitle>
              </div>
              <CardDescription>
                Plan sessions and track completion
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                View Schedule
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Search</CardTitle>
            <CardDescription>
              Search for clients or exercises
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Input placeholder="Search..." className="flex-1" />
            <Button>Search</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App
