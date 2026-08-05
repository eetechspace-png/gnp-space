import { useState, useMemo } from "react";
import { useListStreams, useListCourses, useListCareerStats, useGetCourse } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, Filter, Clock, Briefcase, TrendingUp, X } from "lucide-react";

export default function CoursesPage() {
  const [selectedStream, setSelectedStream] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

  const { data: rawStreams, isLoading: isLoadingStreams } = useListStreams({
    query: { queryKey: ["streams"] }
  });

  const { data: rawCourses, isLoading: isLoadingCourses } = useListCourses(
    selectedStream ? { stream: selectedStream } : undefined,
    { query: { queryKey: ["courses", selectedStream] } }
  );

  const { data: rawCareerStats } = useListCareerStats({
    query: { queryKey: ["careerStats"] }
  });

  const { data: rawSingleCourse, isLoading: isLoadingSingleCourse } = useGetCourse(
    selectedCourseId as number, 
    { query: { queryKey: ["course", selectedCourseId], enabled: !!selectedCourseId } }
  );

  // Safely extract array data regardless of API wrapper structure
  const streams = useMemo(() => {
    if (Array.isArray(rawStreams)) return rawStreams;
    if (Array.isArray((rawStreams as any)?.streams)) return (rawStreams as any).streams;
    if (Array.isArray((rawStreams as any)?.data)) return (rawStreams as any).data;
    return [];
  }, [rawStreams]);

  const courses = useMemo(() => {
    if (Array.isArray(rawCourses)) return rawCourses;
    if (Array.isArray((rawCourses as any)?.courses)) return (rawCourses as any).courses;
    if (Array.isArray((rawCourses as any)?.data)) return (rawCourses as any).data;
    return [];
  }, [rawCourses]);

  const careerStats = useMemo(() => {
    if (Array.isArray(rawCareerStats)) return rawCareerStats;
    if (Array.isArray((rawCareerStats as any)?.stats)) return (rawCareerStats as any).stats;
    if (Array.isArray((rawCareerStats as any)?.data)) return (rawCareerStats as any).data;
    return [];
  }, [rawCareerStats]);

  const singleCourse = useMemo(() => {
    if (!rawSingleCourse) return null;
    return (rawSingleCourse as any).course || (rawSingleCourse as any).data || rawSingleCourse;
  }, [rawSingleCourse]);

  // Safe search filtering
  const filteredCourses = useMemo(() => {
    return courses.filter((course: any) => 
      course?.degreeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course?.professions?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [courses, searchQuery]);

  // Safe stream stat matching
  const selectedStat = useMemo(() => {
    if (!selectedStream) return null;
    return careerStats.find((stat: any) => stat.stream === selectedStream) || null;
  }, [careerStats, selectedStream]);

  return (
    <div className="container max-w-7xl mx-auto py-10 px-4 flex flex-col md:flex-row gap-8">
      
      {/* Sidebar: Filters */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-primary flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Streams
          </h2>
          
          <div className="space-y-2">
            <button
              onClick={() => setSelectedStream(null)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex justify-between items-center
                ${selectedStream === null 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "hover:bg-muted text-muted-foreground"}`}
            >
              <span>All Streams</span>
            </button>
            
            {isLoadingStreams ? (
              <div className="space-y-2 animate-pulse">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-10 bg-muted rounded-lg w-full"></div>
                ))}
              </div>
            ) : (
              streams.map((stream: any) => (
                <button
                  key={stream.name || stream.id}
                  onClick={() => setSelectedStream(stream.name)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex justify-between items-center
                    ${selectedStream === stream.name 
                      ? "bg-primary text-primary-foreground shadow-sm" 
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                >
                  <span className="truncate pr-2">{stream.name}</span>
                  <Badge variant={selectedStream === stream.name ? "secondary" : "outline"} className="shrink-0">
                    {stream.courseCount ?? 0}
                  </Badge>
                </button>
              ))
            )}
          </div>
        </div>

        {selectedStat && (
          <Card className="bg-secondary/10 border-secondary/20">
            <CardHeader className="pb-3 pt-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-secondary" />
                Career Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm pb-4">
              <p className="text-muted-foreground mb-2">
                Top professions for {selectedStat.stream}:
              </p>
              <ul className="space-y-1 list-disc pl-4 text-foreground font-medium">
                {Array.isArray(selectedStat.topProfessions) ? (
                  selectedStat.topProfessions.map((prof: string, i: number) => (
                    <li key={i}>{prof}</li>
                  ))
                ) : null}
              </ul>
            </CardContent>
          </Card>
        )}
      </aside>

      {/* Main Content: Courses */}
      <div className="flex-1 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-serif font-bold text-primary">University Courses</h1>
          <p className="text-muted-foreground">
            Explore degree programs and academic pathways for your future career.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Search degrees or professions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
          />
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {isLoadingCourses ? (
            [1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-4"><div className="h-6 bg-muted rounded w-3/4"></div></CardHeader>
                <CardContent><div className="h-20 bg-muted rounded"></div></CardContent>
              </Card>
            ))
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-full py-12 text-center border rounded-xl bg-muted/20">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <h3 className="text-lg font-medium text-foreground">No courses found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
            </div>
          ) : (
            filteredCourses.map((course: any) => {
              const professionList = course?.professions ? course.professions.split(",") : [];
              return (
                <Card 
                  key={course.id} 
                  onClick={() => setSelectedCourseId(course.id)}
                  className="group hover:border-primary/50 cursor-pointer transition-colors overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md"
                >
                  <CardHeader className="bg-muted/30 pb-4 border-b">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <Badge variant="outline" className="mb-2 bg-background">{course.stream}</Badge>
                        <CardTitle className="text-xl leading-tight group-hover:text-primary transition-colors">
                          {course.degreeName}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <Clock className="h-4 w-4 text-secondary" />
                        <span className="font-medium">Duration:</span>
                        <span className="text-muted-foreground">{course.duration}</span>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 text-sm text-foreground mb-2">
                          <Briefcase className="h-4 w-4 text-secondary" />
                          <span className="font-medium">Top Professions:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 ml-6">
                          {professionList.slice(0, 3).map((prof: string, idx: number) => (
                            <span key={idx} className="inline-flex text-xs bg-primary/5 text-primary px-2 py-1 rounded-md border border-primary/10">
                              {prof.trim()}
                            </span>
                          ))}
                          {professionList.length > 3 && (
                            <span className="inline-flex text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md">
                              +{professionList.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Course Detail Modal */}
      {selectedCourseId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in">
          <div 
            className="absolute inset-0" 
            onClick={() => setSelectedCourseId(null)}
          ></div>
          <Card className="relative z-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            {isLoadingSingleCourse || !singleCourse ? (
              <div className="p-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
                <CardHeader className="bg-primary text-primary-foreground rounded-t-xl pb-6 relative">
                  <button 
                    onClick={() => setSelectedCourseId(null)}
                    className="absolute right-4 top-4 p-1 hover:bg-white/20 rounded-md transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <Badge className="w-fit mb-2 bg-secondary text-secondary-foreground border-none">
                    {singleCourse.stream}
                  </Badge>
                  <CardTitle className="text-2xl text-white">{singleCourse.degreeName}</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="flex items-center gap-3 text-foreground bg-muted/50 p-3 rounded-lg border">
                    <Clock className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Duration</p>
                      <p className="font-semibold">{singleCourse.duration}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Briefcase className="h-5 w-5 text-secondary" />
                      Associated Professions
                    </h4>
                    <div className="grid grid-cols-1 gap-2 pl-7">
                      {singleCourse.professions?.split(',').map((prof: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-secondary"></div>
                          <span className="text-sm font-medium">{prof.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}