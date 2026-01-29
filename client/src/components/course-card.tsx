import { Link } from "wouter";
import { Course } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, BarChart, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: Course;
  progress?: number;
  isEnrolled?: boolean;
}

export function CourseCard({ course, progress, isEnrolled }: CourseCardProps) {
  return (
    <Card className="group h-full flex flex-col overflow-hidden border-border/50 bg-card hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-48 bg-muted overflow-hidden">
        {course.imageUrl ? (
          <img 
            src={course.imageUrl} 
            alt={course.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/5 to-primary/20 flex items-center justify-center">
            <BarChart className="w-12 h-12 text-primary/30" />
          </div>
        )}
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm font-medium">
            {course.category}
          </Badge>
          <Badge variant={course.level === 'beginner' ? 'default' : course.level === 'intermediate' ? 'secondary' : 'outline'} className="capitalize bg-background/90 backdrop-blur-sm">
            {course.level}
          </Badge>
        </div>
      </div>
      
      <CardHeader className="p-5 pb-2">
        <h3 className="font-bold text-lg line-clamp-1 group-hover:text-primary transition-colors">
          {course.title}
        </h3>
      </CardHeader>
      
      <CardContent className="p-5 pt-2 flex-1">
        <p className="text-muted-foreground text-sm line-clamp-2">
          {course.description}
        </p>
        
        {typeof progress === 'number' && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-500" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-5 pt-0 mt-auto">
        <Link href={`/courses/${course.id}`} className="w-full">
          <Button className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors" variant={isEnrolled ? "default" : "outline"}>
            {isEnrolled ? (
              progress === 100 ? "Review Course" : "Continue Learning"
            ) : (
              "View Course"
            )}
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
