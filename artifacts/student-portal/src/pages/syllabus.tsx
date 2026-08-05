import { useState, useMemo } from "react";
import { useListUniversities, useListCourses, useListUniversitySubjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Search, GraduationCap, Building } from "lucide-react";

export default function SyllabusPage() {
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<number>(1);

  const { data: rawUniversities, isLoading: isLoadingUnivs } = useListUniversities();
  const { data: rawCourses } = useListCourses();

  // 1. Un-wrap raw API responses safely using fallback logic
  const universities = useMemo(() => {
    if (Array.isArray(rawUniversities)) return rawUniversities;
    if (Array.isArray((rawUniversities as any)?.universities)) return (rawUniversities as any).universities;
    if (Array.isArray((rawUniversities as any)?.data)) return (rawUniversities as any).data;
    return [];
  }, [rawUniversities]);

  const courses = useMemo(() => {
    if (Array.isArray(rawCourses)) return rawCourses;
    if (Array.isArray((rawCourses as any)?.courses)) return (rawCourses as any).courses;
    if (Array.isArray((rawCourses as any)?.data)) return (rawCourses as any).data;
    return [];
  }, [rawCourses]);

  // 2. Safely derive unique courses with optional chaining
  const uniqueCourses = useMemo(() => {
    const courseNames = courses
      .map((c: any) => c?.degreeName)
      .filter((name: any): name is string => Boolean(name));
    return Array.from(new Set(courseNames)).sort();
  }, [courses]);

  const { data: rawSubjects, isLoading: isLoadingSubjects } = useListUniversitySubjects(
    (selectedUniversity || selectedCourse) ? {
      university: selectedUniversity || undefined,
      course: selectedCourse || undefined,
      semester: selectedSemester
    } : undefined,
    {
      query: { enabled: !!(selectedUniversity || selectedCourse) }
    }
  );

  // 3. Un-wrap subjects API response
  const subjects = useMemo(() => {
    if (Array.isArray(rawSubjects)) return rawSubjects;
    if (Array.isArray((rawSubjects as any)?.subjects)) return (rawSubjects as any).subjects;
    if (Array.isArray((rawSubjects as any)?.data)) return (rawSubjects as any).data;
    return [];
  }, [rawSubjects]);

  return (
    <div className="container max-w-6xl mx-auto py-10 px-4 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-serif font-bold text-primary">Syllabus Search</h1>
        <p className="text-lg text-muted-foreground">
          Find detailed subject lists and curriculum for university degree programs.
        </p>
      </div>

      {/* Filters */}
      <Card className="bg-primary text-primary-foreground border-none shadow-md">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-primary-foreground/80 flex items-center gap-2">
                <Building className="h-4 w-4" />
                Select University
              </label>
              <select 
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                disabled={isLoadingUnivs}
                className="w-full h-11 rounded-lg border-0 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary transition-shadow appearance-none"
              >
                <option value="" className="text-foreground">All Universities</option>
                {universities.map((u: any, idx: number) => {
                  const univName = typeof u === "string" ? u : u?.name || u?.universityName;
                  return (
                    <option key={u?.id || idx} value={univName} className="text-foreground">
                      {univName}
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-primary-foreground/80 flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                Select Degree Program
              </label>
              <select 
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full h-11 rounded-lg border-0 bg-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary transition-shadow appearance-none"
              >
                <option value="" className="text-foreground">All Degree Programs</option>
                {uniqueCourses.map((c: string) => (
                  <option key={c} value={c} className="text-foreground">{c}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Semester Tabs & Results */}
      {(!selectedUniversity && !selectedCourse) ? (
        <Card className="border-dashed bg-muted/20">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-12 w-12 text-muted-foreground opacity-30 mb-4" />
            <h3 className="text-xl font-serif font-semibold text-foreground mb-2">Search for a Syllabus</h3>
            <p className="text-muted-foreground max-w-md">
              Please select a university or a degree program above to view the corresponding subjects and curriculum details.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Semester Tabs */}
          <div className="flex overflow-x-auto pb-2 scrollbar-hide border-b border-border/50">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
              <button
                key={sem}
                onClick={() => setSelectedSemester(sem)}
                className={`
                  flex-shrink-0 px-6 py-3 text-sm font-medium transition-all border-b-2
                  ${selectedSemester === sem 
                    ? "border-secondary text-primary font-bold bg-secondary/5" 
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"}
                `}
              >
                Semester {sem}
              </button>
            ))}
          </div>

          {/* Results Table */}
          <Card>
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Semester {selectedSemester} Subjects</CardTitle>
                  <CardDescription>
                    {selectedUniversity || "All Universities"} • {selectedCourse || "All Degrees"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {isLoadingSubjects ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-14 bg-muted animate-pulse rounded-lg w-full"></div>
                  ))}
                </div>
              ) : subjects.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p>No subjects found for this semester.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-lg">Subject Name</th>
                        <th className="px-4 py-3">Degree</th>
                        <th className="px-4 py-3">University</th>
                        <th className="px-4 py-3 rounded-tr-lg text-right">Syllabus Link</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.map((subject: any) => (
                        <tr key={subject?.id || subject?.subjectName} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-4 font-medium text-foreground">{subject?.subjectName}</td>
                          <td className="px-4 py-4 text-muted-foreground">{subject?.courseName}</td>
                          <td className="px-4 py-4 text-muted-foreground">{subject?.universityName}</td>
                          <td className="px-4 py-4 text-right">
                            {subject?.syllabusUrl ? (
                              <a 
                                href={subject.syllabusUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-secondary hover:underline font-medium inline-flex items-center gap-1"
                              >
                                View PDF
                              </a>
                            ) : (
                              <span className="text-muted-foreground/50 italic text-xs">Not available</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}