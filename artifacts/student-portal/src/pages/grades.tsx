import React from "react";
import { motion, Variants } from "framer-motion";
import { SidebarLayout } from "@/components/layout/sidebar-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { mockStudent, mockGpaHistory, mockPastGrades } from "@/lib/mock-data";
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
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

export default function GradesPage() {
  return (
    <SidebarLayout>
      <div className="space-y-8 pb-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">Academic Record</h1>
          <p className="text-muted-foreground mt-1 text-sm">Official grade report and GPA history</p>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show" className="grid gap-6 lg:grid-cols-3">
          <motion.div variants={item} className="lg:col-span-1">
            <Card className="bg-primary text-primary-foreground border-none h-full">
              <CardContent className="p-8 flex flex-col justify-center h-full">
                <div className="space-y-2 mb-8">
                  <h2 className="text-sm font-medium opacity-80 uppercase tracking-widest">Cumulative GPA</h2>
                  <div className="text-6xl font-serif font-bold">{mockStudent.gpa.toFixed(2)}</div>
                </div>
                <div className="space-y-4 border-t border-primary-foreground/20 pt-6">
                  <div className="flex justify-between items-center">
                    <span className="opacity-80 text-sm">Total Credits Earned</span>
                    <span className="font-bold">{mockStudent.creditsCompleted}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="opacity-80 text-sm">Academic Standing</span>
                    <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary">
                      {mockStudent.enrollmentStatus}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>GPA Trend</CardTitle>
                <CardDescription>Your performance over the last 5 semesters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockGpaHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="semester" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                        dy={10}
                      />
                      <YAxis 
                        domain={[3.0, 4.0]} 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="gpa" 
                        stroke="hsl(var(--secondary))" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorGpa)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
          {mockPastGrades.map((term) => (
            <motion.div key={term.semester} variants={item}>
              <Card>
                <CardHeader className="pb-3 border-b">
                  <CardTitle className="text-lg">{term.semester}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-[120px]">Course</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead className="text-right w-[100px]">Credits</TableHead>
                        <TableHead className="text-right w-[100px]">Grade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {term.courses.map((course) => (
                        <TableRow key={course.code}>
                          <TableCell className="font-mono text-xs">{course.code}</TableCell>
                          <TableCell className="font-medium">{course.name}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{course.credits}</TableCell>
                          <TableCell className="text-right">
                            <span className="inline-flex items-center justify-center font-bold px-2 py-1 rounded bg-secondary/10 text-secondary-foreground text-sm w-8">
                              {course.grade}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SidebarLayout>
  );
}