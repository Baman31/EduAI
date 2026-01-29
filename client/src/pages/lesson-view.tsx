import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useCourse } from "@/hooks/use-courses";
import { useSubmission, useSubmitLesson } from "@/hooks/use-submissions";
import { LayoutSidebar } from "@/components/layout-sidebar";
import { SubmissionViewer } from "@/components/submission-viewer";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ChevronLeft, ChevronRight, UploadCloud } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LessonView() {
  const [, params] = useRoute("/courses/:courseId/lessons/:lessonId");
  const courseId = parseInt(params?.courseId || "0");
  const lessonId = parseInt(params?.lessonId || "0");

  const { data: course, isLoading: courseLoading } = useCourse(courseId);
  const { data: submission, isLoading: subLoading } = useSubmission(lessonId);
  const { mutate: submit, isPending: isSubmitting } = useSubmitLesson();
  const { toast } = useToast();

  const [textContent, setTextContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  if (courseLoading || subLoading || !course) {
    return (
      <LayoutSidebar>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </LayoutSidebar>
    );
  }

  // Find current lesson and navigation
  let currentLesson: any = null;
  let prevLessonId: number | null = null;
  let nextLessonId: number | null = null;

  const allLessons = course.modules?.flatMap(m => m.lessons) || [];
  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  
  if (currentIndex !== -1) {
    currentLesson = allLessons[currentIndex];
    if (currentIndex > 0) prevLessonId = allLessons[currentIndex - 1].id;
    if (currentIndex < allLessons.length - 1) nextLessonId = allLessons[currentIndex + 1].id;
  }

  if (!currentLesson) return <div>Lesson not found</div>;

  const handleSubmit = () => {
    if (!textContent && !fileUrl) {
      toast({ title: "Empty Submission", description: "Please add content or upload a file.", variant: "destructive" });
      return;
    }
    submit({ 
      lessonId, 
      data: { 
        content: textContent,
        fileUrl: fileUrl || undefined,
      } 
    });
  };

  return (
    <LayoutSidebar>
      <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-enter">
        {/* Navigation Header */}
        <div className="flex items-center justify-between">
          <Link href={`/courses/${courseId}`}>
            <Button variant="ghost" className="gap-2">
              <ChevronLeft className="w-4 h-4" /> Back to Course
            </Button>
          </Link>
          <div className="flex gap-2">
            {prevLessonId && (
              <Link href={`/courses/${courseId}/lessons/${prevLessonId}`}>
                <Button variant="outline" size="icon">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </Link>
            )}
            {nextLessonId && (
              <Link href={`/courses/${courseId}/lessons/${nextLessonId}`}>
                <Button variant="outline" size="icon">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Lesson Content */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className="capitalize">{currentLesson.type}</Badge>
              <h1 className="text-3xl font-bold">{currentLesson.title}</h1>
            </div>
          </div>

          {currentLesson.videoUrl && (
            <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
              <iframe 
                src={currentLesson.videoUrl} 
                className="w-full h-full" 
                allowFullScreen 
                title={currentLesson.title}
              />
            </div>
          )}

          {currentLesson.content && (
            <div className="prose prose-lg dark:prose-invert max-w-none bg-card p-8 rounded-xl border border-border shadow-sm">
              {/* Simple render, would use ReactMarkdown in production */}
              <div dangerouslySetInnerHTML={{ __html: currentLesson.content.replace(/\n/g, '<br/>') }} />
            </div>
          )}
        </div>

        {/* Submission Section */}
        {currentLesson.type === 'assignment' && (
          <div className="mt-12 pt-8 border-t border-border">
            <h2 className="text-2xl font-bold mb-6">Your Assignment</h2>
            
            {submission ? (
              <SubmissionViewer submission={submission} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Submit Your Work</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Text Answer</label>
                    <Textarea 
                      placeholder="Type your answer here..." 
                      className="min-h-[150px]"
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Or Upload File</label>
                    <div className="flex items-center gap-4">
                      <ObjectUploader
                        onGetUploadParameters={async (file) => {
                          const res = await fetch("/api/uploads/request-url", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              name: file.name,
                              size: file.size,
                              contentType: file.type,
                            }),
                          });
                          const { uploadURL } = await res.json();
                          return { method: "PUT", url: uploadURL, headers: { "Content-Type": file.type } };
                        }}
                        onComplete={(result) => {
                          if (result.successful[0]) {
                            setFileUrl(result.successful[0].uploadURL);
                            toast({ title: "File Uploaded", description: "File ready to submit." });
                          }
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <UploadCloud className="w-4 h-4" />
                          {fileUrl ? "Change File" : "Upload File"}
                        </div>
                      </ObjectUploader>
                      {fileUrl && <span className="text-sm text-green-600 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Uploaded</span>}
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg" 
                    onClick={handleSubmit} 
                    disabled={isSubmitting || (!textContent && !fileUrl)}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing with AI...
                      </>
                    ) : (
                      "Submit Assignment"
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </LayoutSidebar>
  );
}
