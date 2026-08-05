import React from "react";
import { motion, Variants } from "framer-motion";
import { 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Bell
} from "lucide-react";
import { SidebarLayout } from "@/components/layout/sidebar-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { mockStudent, mockCourses, mockRecentActivity, mockDeadlines } from "@/lib/mock-data";

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { type: "spring" as const, stiffness: 300, damping: 24 } 
  }
};

export default function DashboardPage() {
  return (
    <SidebarLayout>
      <div className="space-y-8 pb-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1 text-sm">Welcome back, {mockStudent.firstName}. Here's what's happening today.</p>
        </motion.div>

        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={item}>
            <Card className="bg-primary text-primary-foreground border-none">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium opacity-80">Cumulative GPA</CardTitle>
                <TrendingUp size={16} className="opacity-80" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{mockStudent.gpa.toFixed(2)}</div>
                <p className="text-xs opacity-80 mt-1">Top 15% of your class</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={item}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Credits Earned</CardTitle>
                <GraduationCap size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{mockStudent.creditsCompleted}</div>
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1 text-muted-foreground">
                    <span>Progress to degree</span>
                    <span>71%</span>
                  </div>
                  <Progress value={71} className="h-1.5" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={item}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Courses</CardTitle>
                <BookOpen size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{mockCourses.length}</div>
                <p className="text-xs text-muted-foreground mt-1">14 total credits</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={item}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Next Deadline</CardTitle>
                <Calendar size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-foreground leading-tight truncate">{mockDeadlines[0].title}</div>
                <p className="text-xs text-secondary mt-1 font-medium">{mockDeadlines[0].date}</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="lg:col-span-4 space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Current Semester Schedule</CardTitle>
                <CardDescription>Your registered classes for Fall 2024</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockCourses.map((course) => (
                  <div key={course.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-background text-[10px] font-mono">{course.id}</Badge>
                        <h4 className="font-semibold text-foreground text-sm">{course.name}</h4>
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground gap-4 mt-2">
                        <span className="flex items-center gap-1"><Clock size={12}/> {course.schedule.split(" ")[0]}</span>
                        <span className="flex items-center gap-1 opacity-60">|</span>
                        <span>{course.schedule.substring(course.schedule.indexOf(" ") + 1)}</span>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-muted-foreground mb-1">Current Grade</div>
                      <div className="font-bold text-lg text-primary">{course.grade}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="lg:col-span-3 space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell size={18} className="text-secondary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {mockRecentActivity.map((activity, i) => (
                    <div key={activity.id} className="relative flex gap-4">
                      {i !== mockRecentActivity.length - 1 && (
                        <div className="absolute top-6 bottom-[-24px] left-[15px] w-px bg-border z-0" />
                      )}
                      <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background shadow-sm">
                        <div className="h-2 w-2 rounded-full bg-secondary" />
                      </div>
                      <div className="space-y-1 pb-2">
                        <p className="text-sm font-medium leading-none">{activity.title}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded">{activity.course}</span>
                          <span>{activity.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {mockDeadlines.map((deadline) => (
                    <li key={deadline.id} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                        <Calendar size={18} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium leading-tight">{deadline.title}</p>
                        <p className="text-xs text-muted-foreground">{deadline.date} • {deadline.course}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </SidebarLayout>
  );
}