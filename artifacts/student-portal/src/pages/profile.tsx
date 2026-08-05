import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  useGetStudent, 
  useCreateStudent, 
  useUpdateStudent, 
  useGetProgressByUser,
  useCreateProgress,
  useUpdateProgress 
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { User, CheckCircle2, Circle, TrendingUp, Trophy, BookOpen } from "lucide-react";

export default function ProfilePage() {
  const { userId, isLoaded, login } = useAuth();
  
  const { data: student, isLoading: isStudentLoading } = useGetStudent(userId as number, { 
    query: { enabled: !!userId } 
  });
  
  const { data: progress, refetch: refetchProgress } = useGetProgressByUser(userId as number, {
    query: { enabled: !!userId && !!student }
  });

  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const createProgress = useCreateProgress();
  const updateProgress = useUpdateProgress();

  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    currentStream: "",
    targetCareer: ""
  });

  useEffect(() => {
    if (student) {
      setFormData({
        fullName: student.fullName,
        phoneNumber: student.phoneNumber,
        currentStream: student.currentStream,
        targetCareer: student.targetCareer
      });
    }
  }, [student]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (student) {
      updateStudent.mutate({ id: student.id, data: formData }, {
        onSuccess: () => alert("Profile updated successfully")
      });
    } else {
      createStudent.mutate({ data: formData }, {
        onSuccess: (newStudent) => {
          login(newStudent.id);
          // Initialize progress record for new student
          createProgress.mutate({ 
            data: { userId: newStudent.id, currentSemester: 1, completedSubjects: [] } 
          });
          alert("Profile created successfully!");
        }
      });
    }
  };

  const handleSemesterChange = (newSem: number) => {
    if (!progress) return;
    updateProgress.mutate({ 
      id: progress.id, 
      data: { currentSemester: newSem } 
    }, { onSuccess: () => refetchProgress() });
  };

  const toggleSubject = (subject: string) => {
    if (!progress) return;
    const isCompleted = progress.completedSubjects?.includes(subject);
    const updatedSubjects = isCompleted 
      ? (progress.completedSubjects || []).filter(s => s !== subject)
      : [...(progress.completedSubjects || []), subject];
      
    updateProgress.mutate({
      id: progress.id,
      data: { completedSubjects: updatedSubjects }
    }, { onSuccess: () => refetchProgress() });
  };

  if (!isLoaded) return null;

  // Placeholder subjects to demonstrate the checklist feature
  const commonSubjects = [
    "Engineering Mathematics I",
    "Applied Physics",
    "Programming in C",
    "Engineering Graphics",
    "Data Structures",
    "Database Management Systems",
    "Operating Systems",
    "Computer Networks"
  ];

  const currentSem = progress?.currentSemester || 1;
  const progressPercent = Math.min(100, Math.round((currentSem / 8) * 100));
  const completedCount = progress?.completedSubjects?.length || 0;

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-serif font-bold text-primary">Student Profile</h1>
        <p className="text-lg text-muted-foreground">
          Manage your personal details and track your academic journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Form */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <User className="h-6 w-6 text-secondary" />
                {student ? "Your Details" : "Create Profile"}
              </CardTitle>
              <CardDescription>
                {student ? "Update your current information." : "Register to track your progress and access personalized features."}
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleProfileSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName" 
                    name="fullName" 
                    value={formData.fullName} 
                    onChange={handleInputChange} 
                    placeholder="e.g. Rahul Sharma"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Mobile Number</Label>
                  <Input 
                    id="phoneNumber" 
                    name="phoneNumber" 
                    value={formData.phoneNumber} 
                    onChange={handleInputChange} 
                    placeholder="e.g. 9876543210"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currentStream">Current Stream</Label>
                  <Input 
                    id="currentStream" 
                    name="currentStream" 
                    value={formData.currentStream} 
                    onChange={handleInputChange} 
                    placeholder="e.g. 12th Science (PCM)"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetCareer">Target Career</Label>
                  <Input 
                    id="targetCareer" 
                    name="targetCareer" 
                    value={formData.targetCareer} 
                    onChange={handleInputChange} 
                    placeholder="e.g. Software Engineer"
                    required 
                  />
                </div>
              </CardContent>
              <CardFooter className="pt-2">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createStudent.isPending || updateStudent.isPending}
                >
                  {student ? "Save Changes" : "Create Profile"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        {/* Progress Dashboard */}
        <div className="lg:col-span-2">
          {!student ? (
            <Card className="h-full flex flex-col items-center justify-center p-12 text-center border-dashed bg-muted/30">
              <Trophy className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-serif font-medium mb-2">Track Your Progress</h3>
              <p className="text-muted-foreground max-w-sm">
                Create a student profile first to unlock the progress dashboard, track semesters, and maintain your subject checklist.
              </p>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Progress Overview Card */}
              <Card className="bg-primary text-primary-foreground overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <TrendingUp className="h-48 w-48" />
                </div>
                <CardHeader>
                  <CardTitle className="text-white text-2xl">Degree Progress</CardTitle>
                  <CardDescription className="text-primary-foreground/80">
                    Your journey towards becoming a {student.targetCareer || 'professional'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 flex justify-between items-end">
                    <span className="text-3xl font-bold font-serif">{progressPercent}%</span>
                    <span className="text-sm font-medium text-secondary">Semester {currentSem} of 8</span>
                  </div>
                  <div className="h-3 w-full bg-primary-foreground/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-secondary transition-all duration-1000 ease-out rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  
                  <div className="mt-8 flex flex-wrap gap-2">
                    <span className="text-sm mr-2 py-1">Update Current Semester:</span>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                      <button
                        key={sem}
                        onClick={() => handleSemesterChange(sem)}
                        className={`w-8 h-8 rounded-full text-xs font-bold transition-colors ${
                          currentSem >= sem 
                            ? 'bg-secondary text-secondary-foreground' 
                            : 'bg-primary-foreground/10 hover:bg-primary-foreground/20 text-white'
                        }`}
                      >
                        {sem}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Subject Checklist */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-secondary" />
                        Subject Checklist
                      </CardTitle>
                      <CardDescription>Mark the foundation subjects you have completed.</CardDescription>
                    </div>
                    <Badge variant="secondary" className="px-3 py-1 text-sm">
                      {completedCount} / {commonSubjects.length} Done
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {commonSubjects.map((subject, idx) => {
                      const isDone = progress?.completedSubjects?.includes(subject);
                      return (
                        <div 
                          key={idx}
                          onClick={() => toggleSubject(subject)}
                          className={`
                            flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all
                            ${isDone ? 'bg-secondary/10 border-secondary/30' : 'hover:bg-muted'}
                          `}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground shrink-0" />
                          )}
                          <span className={`text-sm font-medium ${isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {subject}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}