import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { LayoutSidebar } from "@/components/layout-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
  
  const [bio, setBio] = useState("");
  const [expertise, setExpertise] = useState("");

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setExpertise(profile.expertise || "");
    }
  }, [profile]);

  if (isLoading) {
    return (
      <LayoutSidebar>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </LayoutSidebar>
    );
  }

  const handleSave = () => {
    updateProfile({ bio, expertise });
  };

  return (
    <LayoutSidebar>
      <div className="max-w-2xl mx-auto space-y-8 animate-enter">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
          <p className="text-muted-foreground">Manage your public profile and preferences</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-3xl">
                {user?.firstName?.[0] || "U"}
              </div>
              <div>
                <h3 className="font-bold text-lg">{user?.firstName} {user?.lastName}</h3>
                <p className="text-muted-foreground">{user?.email}</p>
                <span className="inline-block mt-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
                  {profile?.role}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Bio</label>
              <Textarea 
                placeholder="Tell us about yourself..." 
                className="min-h-[100px]"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            {profile?.role === "educator" && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Areas of Expertise</label>
                <Input 
                  placeholder="e.g. Computer Science, Mathematics"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                />
              </div>
            )}

            <Button onClick={handleSave} disabled={isUpdating} className="w-full sm:w-auto">
              {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </LayoutSidebar>
  );
}
