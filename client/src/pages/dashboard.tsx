import { useAuth } from "@/hooks/use-auth";
import { useMyEnrollments, useCourses } from "@/hooks/use-courses";
import { useProfile } from "@/hooks/use-profile";
import { LayoutSidebar } from "@/components/layout-sidebar";
import { CourseCard } from "@/components/course-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, BookOpen, Star, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: enrollments, isLoading: enrollmentsLoading } = useMyEnrollments();
  const { data: recommended, isLoading: recommendedLoading } = useCourses();

  if (enrollmentsLoading || recommendedLoading) {
    return (
      <LayoutSidebar>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </LayoutSidebar>
    );
  }

  // Filter recommended to exclude enrolled
  const enrolledIds = enrollments?.map(e => e.id) || [];
  const suggestions = recommended?.filter(c => !enrolledIds.includes(c.id)).slice(0, 3) || [];

  return (
    <LayoutSidebar>
      <div className="space-y-8 animate-enter">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, <span className="text-primary">{user?.firstName || "Student"}</span>!
            </h1>
            <p className="text-muted-foreground mt-1">
              Ready to continue your learning journey?
            </p>
          </div>
          <Link href="/courses">
            <Button className="gap-2 shadow-lg shadow-primary/25">
              Explore Courses <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-none text-white shadow-lg shadow-blue-500/20">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-blue-100 font-medium">Enrolled Courses</p>
                <h3 className="text-3xl font-bold">{enrollments?.length || 0}</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-none text-white shadow-lg shadow-purple-500/20">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-purple-100 font-medium">In Progress</p>
                <h3 className="text-3xl font-bold">
                  {enrollments?.filter(e => e.progress < 100).length || 0}
                </h3>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 border-none text-white shadow-lg shadow-amber-500/20">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-amber-100 font-medium">Completed</p>
                <h3 className="text-3xl font-bold">
                  {enrollments?.filter(e => e.progress === 100).length || 0}
                </h3>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Continue Learning */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Continue Learning
          </h2>
          {enrollments?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.slice(0, 3).map(course => (
                <CourseCard 
                  key={course.id} 
                  course={course} 
                  progress={course.progress} 
                  isEnrolled={true} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-muted rounded-xl">
              <p className="text-muted-foreground">You haven't enrolled in any courses yet.</p>
              <Link href="/courses">
                <Button variant="link" className="mt-2">Browse Catalog</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Recommended */}
        {suggestions.length > 0 && (
          <div className="space-y-4 pt-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" /> Recommended for You
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {suggestions.map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        )}
      </div>
    </LayoutSidebar>
  );
}
