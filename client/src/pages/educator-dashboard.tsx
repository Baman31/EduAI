import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { LayoutSidebar } from "@/components/layout-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Users, BookOpen, DollarSign } from "lucide-react";
import { Link } from "wouter";

export default function EducatorDashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <LayoutSidebar>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </LayoutSidebar>
    );
  }

  // Redirect if not educator
  if (profile?.role !== "educator" && profile?.role !== "admin") {
    return (
      <LayoutSidebar>
        <div className="p-8 text-center">
          <h2 className="text-2xl font-bold text-destructive">Access Denied</h2>
          <p className="text-muted-foreground mt-2">You need an educator account to view this page.</p>
          <Link href="/dashboard"><Button className="mt-4">Go to Student Dashboard</Button></Link>
        </div>
      </LayoutSidebar>
    );
  }

  return (
    <LayoutSidebar>
      <div className="space-y-8 animate-enter">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Educator Dashboard</h1>
            <p className="text-muted-foreground">Manage your courses and students</p>
          </div>
          <Button className="gap-2">
            <Plus className="w-4 h-4" /> Create New Course
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard icon={Users} title="Total Students" value="1,234" trend="+12%" />
          <StatsCard icon={BookOpen} title="Active Courses" value="8" trend="+1" />
          <StatsCard icon={DollarSign} title="Revenue" value="$12,450" trend="+8%" />
        </div>

        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-semibold mb-2">Create Your Next Course</h3>
            <p className="text-muted-foreground mb-6">
              Share your knowledge with the world. Our AI tools help you build curriculum faster.
            </p>
            <Button size="lg" className="w-full">Start Course Builder</Button>
          </div>
        </div>
      </div>
    </LayoutSidebar>
  );
}

function StatsCard({ icon: Icon, title, value, trend }: any) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-3xl font-bold mt-1">{value}</h3>
          <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full mt-2 inline-block">
            {trend} from last month
          </span>
        </div>
        <div className="p-4 bg-primary/10 rounded-full text-primary">
          <Icon className="w-6 h-6" />
        </div>
      </CardContent>
    </Card>
  );
}
