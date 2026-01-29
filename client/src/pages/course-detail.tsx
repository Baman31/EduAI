import { useState } from "react";
import { useCourse, useEnrollCourse, useMyEnrollments } from "@/hooks/use-courses";
import { useRoute, Link } from "wouter";
import { LayoutSidebar } from "@/components/layout-sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2, PlayCircle, FileText, CheckCircle, Lock, GraduationCap } from "lucide-react";
import { Course } from "@shared/schema";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: course, isLoading } = useCourse(id);
  const { data: enrollments } = useMyEnrollments();
  const { mutate: enroll, isPending: isEnrolling } = useEnrollCourse();

  const enrollment = enrollments?.find(e => e.id === id);
  const isEnrolled = !!enrollment;

  if (isLoading || !course) {
    return (
      <LayoutSidebar>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </LayoutSidebar>
    );
  }

  return (
    <LayoutSidebar>
      <div className="max-w-5xl mx-auto space-y-8 animate-enter">
        {/* Header */}
        <div className="relative rounded-2xl overflow-hidden bg-muted aspect-[21/9] shadow-xl">
          {course.imageUrl && (
            <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-8 text-white">
            <div className="space-y-4">
              <div className="flex gap-2">
                <Badge className="bg-primary hover:bg-primary/90 text-white border-none">{course.category}</Badge>
                <Badge variant="outline" className="text-white border-white/30 backdrop-blur-sm capitalize">{course.level}</Badge>
              </div>
              <h1 className="text-4xl font-bold">{course.title}</h1>
              <p className="text-lg text-white/80 max-w-2xl">{course.description}</p>
              
              <div className="pt-4">
                {isEnrolled ? (
                  <Button size="lg" className="gap-2 bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-5 h-5" />
                    Enrolled - {enrollment?.progress}% Complete
                  </Button>
                ) : (
                  <Button 
                    size="lg" 
                    className="gap-2 text-lg px-8 shadow-lg shadow-primary/25" 
                    onClick={() => enroll(course.id)}
                    disabled={isEnrolling}
                  >
                    {isEnrolling ? <Loader2 className="w-5 h-5 animate-spin" /> : <GraduationCap className="w-5 h-5" />}
                    Enroll Now {course.price > 0 ? `• $${(course.price / 100).toFixed(2)}` : "• Free"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Course Curriculum</h2>
              <Accordion type="single" collapsible className="w-full">
                {course.modules?.map((module, idx) => (
                  <AccordionItem key={module.id} value={`item-${module.id}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3 text-left">
                        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                          {idx + 1}
                        </span>
                        <span className="font-semibold">{module.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pl-11 pr-4 pb-4">
                      <div className="space-y-2">
                        {module.lessons?.map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border">
                            <div className="flex items-center gap-3">
                              {lesson.type === 'video' ? (
                                <PlayCircle className="w-4 h-4 text-primary" />
                              ) : (
                                <FileText className="w-4 h-4 text-primary" />
                              )}
                              <span className="text-sm font-medium">{lesson.title}</span>
                            </div>
                            
                            {isEnrolled ? (
                              <Link href={`/courses/${course.id}/lessons/${lesson.id}`}>
                                <Button size="sm" variant="ghost" className="h-8">Start</Button>
                              </Link>
                            ) : (
                              <Lock className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm sticky top-8">
              <h3 className="font-semibold mb-4">Instructor</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                  E
                </div>
                <div>
                  <p className="font-medium">Expert Educator</p>
                  <p className="text-xs text-muted-foreground">Senior Instructor</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Learn from industry experts with years of experience in the field.
              </p>
            </div>
          </div>
        </div>
      </div>
    </LayoutSidebar>
  );
}
