import { Submission, Evaluation } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle, FileText } from "lucide-react";

interface SubmissionViewerProps {
  submission: Submission & { evaluation?: Evaluation };
}

export function SubmissionViewer({ submission }: SubmissionViewerProps) {
  const score = submission.evaluation?.score;
  const isPassing = score && score >= 70;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your Submission</CardTitle>
        </CardHeader>
        <CardContent>
          {submission.content && (
            <div className="prose prose-sm dark:prose-invert max-w-none bg-muted/30 p-4 rounded-lg">
              <p>{submission.content}</p>
            </div>
          )}
          {submission.fileUrl && (
            <div className="mt-4 flex items-center gap-3 p-3 bg-muted rounded-lg">
              <FileText className="w-8 h-8 text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium">Attached File</p>
                <a href={submission.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">
                  View Upload
                </a>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {submission.evaluation ? (
        <Card className={isPassing ? "border-green-500/50 bg-green-500/5" : "border-red-500/50 bg-red-500/5"}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {isPassing ? <CheckCircle className="text-green-600 w-5 h-5" /> : <XCircle className="text-red-600 w-5 h-5" />}
              AI Evaluation
            </CardTitle>
            <Badge variant={isPassing ? "default" : "destructive"} className="text-base px-3 py-1">
              Score: {score}%
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm mb-1">Feedback</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {(submission.evaluation.feedback as any)?.general || "No detailed feedback provided."}
                </p>
              </div>
              
              {(submission.evaluation.feedback as any)?.strengths && (
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-green-600 dark:text-green-400">Strengths</h4>
                  <ul className="list-disc list-inside text-sm text-muted-foreground">
                    {(submission.evaluation.feedback as any).strengths.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(submission.evaluation.feedback as any)?.improvements && (
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-amber-600 dark:text-amber-400">Areas for Improvement</h4>
                  <ul className="list-disc list-inside text-sm text-muted-foreground">
                    {(submission.evaluation.feedback as any).improvements.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardContent className="flex items-center gap-3 p-6">
            <AlertCircle className="w-6 h-6 text-amber-600 animate-pulse" />
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100">Pending Evaluation</p>
              <p className="text-sm text-amber-800 dark:text-amber-200/80">
                Your submission is currently being analyzed by our AI grading engine. This usually takes less than a minute.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
