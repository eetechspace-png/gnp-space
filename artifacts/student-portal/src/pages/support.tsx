import { useAuth } from "@/hooks/use-auth";
import { useGetStudent, useListStudents, useListProgress } from "@workspace/api-client-react";
import { MessageCircle, Phone, Mail, MapPin, LifeBuoy, Users, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SupportPage() {
  const { userId } = useAuth();
  
  const { data: student } = useGetStudent(userId as number, { 
    query: { queryKey: ["student", userId], enabled: !!userId } 
  });

  const { data: studentsList } = useListStudents({
    query: { queryKey: ["students"] }
  });

  const { data: progressList } = useListProgress({
    query: { queryKey: ["progressList"] }
  });

  const getWhatsAppLink = () => {
    const supportNumber = "919876543210";
    let text = "Hello CareerPath team, I need some guidance with my educational planning.";
    
    if (student) {
      text = `Hello CareerPath team. My name is ${student.fullName} (Reg: ${student.phoneNumber}). I am currently in the ${student.currentStream} stream and targeting ${student.targetCareer}. I need some guidance.`;
    }
    
    return `https://wa.me/${supportNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-serif font-bold text-primary">Student Support</h1>
        <p className="text-lg text-muted-foreground">
          Need help navigating your career path? Our counselors are here for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-secondary/20 shadow-md">
          <CardHeader className="bg-primary text-primary-foreground rounded-t-xl pb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-secondary text-secondary-foreground rounded-lg">
                <LifeBuoy className="h-6 w-6" />
              </div>
              <CardTitle className="text-white">Direct Counseling</CardTitle>
            </div>
            <CardDescription className="text-primary-foreground/80 text-base">
              Connect directly with our expert academic counselors via WhatsApp for quick queries and pathway validation.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="space-y-6">
              <div className="flex flex-col gap-4">
                <p className="text-foreground">
                  Our team is available Monday through Saturday, from 9:00 AM to 6:00 PM IST. 
                  We typically respond within 2 hours.
                </p>
                <div className="bg-muted p-4 rounded-lg border flex gap-3 items-start">
                  <MessageCircle className="h-5 w-5 text-secondary mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm">WhatsApp Priority Support</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {student 
                        ? "We will automatically include your profile details to speed up the process." 
                        : "Create a student profile first for personalized support, or message us as a guest."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-6">
            <a 
              href={getWhatsAppLink()} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button size="lg" className="w-full gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white">
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </Button>
            </a>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-5 w-5 text-secondary shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Toll-Free Helpline</p>
                  <p className="text-muted-foreground mt-0.5">1800-123-4567</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 text-sm">
                <Mail className="h-5 w-5 text-secondary shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Email Support</p>
                  <p className="text-muted-foreground mt-0.5">guidance@careerpath.edu.in</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 text-secondary shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Head Office</p>
                  <p className="text-muted-foreground mt-0.5 leading-relaxed">
                    CareerPath EdTech Pvt Ltd<br/>
                    Knowledge Park, Sector 62<br/>
                    Noida, UP 201309
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="pt-8 mt-8 border-t flex flex-wrap justify-center gap-8 text-center text-muted-foreground">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-secondary" />
          <span className="font-medium text-foreground">{studentsList?.length || 0}+ Students Guided</span>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-secondary" />
          <span className="font-medium text-foreground">{progressList?.length || 0}+ Active Journeys</span>
        </div>
      </div>
    </div>
  );
}