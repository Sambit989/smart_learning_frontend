import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus, BookOpen, Edit, Trash2, X, ChevronRight, PlayCircle
} from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

export default function InstructorCoursesPage() {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [managingCourse, setManagingCourse] = useState<any>(null);
    const [lessons, setLessons] = useState<any[]>([]);
    const [addingLesson, setAddingLesson] = useState(false);
    const [newLesson, setNewLesson] = useState({ title: "", duration: "", type: "video", video_url: "", notes_url: "", resources_url: "" });

    // Quiz Management State
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [isManagingQuizzes, setIsManagingQuizzes] = useState(false);
    const [addingQuiz, setAddingQuiz] = useState(false);
    const [newQuiz, setNewQuiz] = useState({ title: "", questions: [{ question: "", options: ["", "", "", ""], correct: 0 }] });

    // Create Course Modal State
    const [isAddingCourse, setIsAddingCourse] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newCourse, setNewCourse] = useState({ title: "", description: "", category: "Development" });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const res = await api.get('/instructor/courses');
            setCourses(res.data);
        } catch (error) {
            toast.error("Failed to load courses");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (id: string) => {
        if (!confirm("Are you sure? All lessons will be permanentely lost.")) return;
        try {
            await api.delete(`/instructor/courses/${id}`);
            setCourses(courses.filter(c => c.id !== id));
            toast.success("Course deleted");
        } catch (error) {
            toast.error("Failed to delete course");
        }
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCourse.title.trim()) return toast.error("Please enter a course title");

        setIsSubmitting(true);
        try {
            const res = await api.post('/instructor/courses', newCourse);
            setIsAddingCourse(false);
            setNewCourse({ title: "", description: "", category: "Development" });
            setCourses([res.data, ...courses]);
            toast.success("Course published successfully!");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to publish course");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openLessonManager = async (course: any) => {
        setManagingCourse(course);
        setIsManagingQuizzes(false);
        try {
            const res = await api.get(`/instructor/courses/${course.id}/lessons`);
            setLessons(res.data);
        } catch (error) {
            toast.error("Failed to load lessons");
        }
    };

    const openQuizManager = async (course: any) => {
        setManagingCourse(course);
        setIsManagingQuizzes(true);
        try {
            const res = await api.get(`/instructor/courses/${course.id}/quizzes`);
            setQuizzes(res.data);
        } catch (error) {
            toast.error("Failed to load quizzes");
        }
    };

    const handleAddQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post(`/instructor/courses/${managingCourse.id}/quizzes`, newQuiz);
            setQuizzes([...quizzes, res.data]);
            setAddingQuiz(false);
            setNewQuiz({ title: "", questions: [{ question: "", options: ["", "", "", ""], correct: 0 }] });
            toast.success("Quiz created!");
        } catch (error) {
            toast.error("Failed to create quiz");
        }
    };

    const handleAddLesson = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post(`/instructor/courses/${managingCourse.id}/lessons`, newLesson);
            setLessons([...lessons, res.data]);
            setAddingLesson(false);
            setNewLesson({ title: "", duration: "", type: "video", video_url: "", notes_url: "", resources_url: "" });
            toast.success("Lesson added!");
        } catch (error) {
            toast.error("Failed to add lesson");
        }
    };

    const handleDeleteLesson = async (id: number) => {
        try {
            await api.delete(`/instructor/lessons/${id}`);
            setLessons(lessons.filter(l => l.id !== id));
            toast.success("Lesson removed");
        } catch (error) {
            toast.error("Failed to delete lesson");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-foreground tracking-tight">My Courses</h1>
                    <p className="text-muted-foreground font-medium">Detailed view of your curriculum and lessons</p>
                </div>
                <button
                    onClick={() => setIsAddingCourse(true)}
                    className="px-6 py-3 rounded-2xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20 hover:shadow-xl transition-all flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Create Course
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                    <div key={course.id} className="glass-card rounded-3xl overflow-hidden border border-border/40 shadow-lg group hover:shadow-2xl transition-all">
                        <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 relative flex items-center justify-center">
                            <BookOpen className="w-12 h-12 text-primary opacity-20" />
                            <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-background/80 backdrop-blur-md text-[10px] font-black uppercase tracking-widest">
                                {course.category || 'Development'}
                            </div>
                        </div>
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-foreground mb-2">{course.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-6 font-medium">
                                {course.description}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/40">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => openLessonManager(course)}
                                        className="px-3 py-1.5 rounded-xl bg-primary/10 text-primary font-bold text-[10px] hover:bg-primary hover:text-white transition-all"
                                    >
                                        Lessons
                                    </button>
                                    <button
                                        onClick={() => openQuizManager(course)}
                                        className="px-3 py-1.5 rounded-xl bg-accent/10 text-accent font-bold text-[10px] hover:bg-accent hover:text-white transition-all"
                                    >
                                        Quizzes
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleDeleteCourse(course.id)}
                                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
                {courses.length === 0 && (
                    <div className="col-span-full py-20 text-center glass-card rounded-[40px] border-2 border-dashed border-border/40">
                        <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                        <p className="text-muted-foreground font-bold">No courses yet. Start by creating one from the Dashboard!</p>
                    </div>
                )}
            </div>

            {/* Lesson Manager Overlay */}
            <AnimatePresence>
                {managingCourse && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setManagingCourse(null)} className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-2xl glass-card rounded-[40px] border border-border/40 shadow-2xl p-8 max-h-[85vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-foreground">{isManagingQuizzes ? "Manage Quizzes" : "Manage Lessons"}</h2>
                                    <p className="text-sm text-muted-foreground">{managingCourse.title}</p>
                                </div>
                                <button onClick={() => setManagingCourse(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-6 h-6" /></button>
                            </div>

                            {isManagingQuizzes ? (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        {quizzes.map((quiz, idx) => (
                                            <div key={quiz.id} className="p-4 rounded-2xl bg-accent/5 border border-accent/20">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-bold text-foreground">{quiz.title}</p>
                                                        <p className="text-[10px] text-muted-foreground uppercase font-black">{quiz.questions?.length || 0} Questions</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {!addingQuiz ? (
                                        <button onClick={() => setAddingQuiz(true)} className="w-full py-4 rounded-2xl border-2 border-dashed border-accent/60 hover:border-accent/40 hover:bg-accent/5 transition-all flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground hover:text-accent">
                                            <Plus className="w-5 h-5" /> Add New Quiz
                                        </button>
                                    ) : (
                                        <form onSubmit={handleAddQuiz} className="space-y-4 p-6 rounded-2xl bg-accent/5 border border-accent/20 text-xs">
                                            <input required placeholder="Quiz Title" value={newQuiz.title} onChange={e => setNewQuiz({ ...newQuiz, title: e.target.value })} className="w-full bg-background border border-border/50 rounded-xl px-4 py-3" />
                                            
                                            {newQuiz.questions.map((q, qIdx) => (
                                                <div key={qIdx} className="space-y-3 p-4 bg-background/50 rounded-xl border border-border/40">
                                                    <input required placeholder={`Question ${qIdx + 1}`} value={q.question} onChange={e => {
                                                        const qs = [...newQuiz.questions];
                                                        qs[qIdx].question = e.target.value;
                                                        setNewQuiz({ ...newQuiz, questions: qs });
                                                    }} className="w-full bg-background border border-border/50 rounded-lg px-3 py-2" />
                                                    
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {q.options.map((opt, oIdx) => (
                                                            <input key={oIdx} required placeholder={`Option ${oIdx + 1}`} value={opt} onChange={e => {
                                                                const qs = [...newQuiz.questions];
                                                                qs[qIdx].options[oIdx] = e.target.value;
                                                                setNewQuiz({ ...newQuiz, questions: qs });
                                                            }} className={`bg-background border rounded-lg px-3 py-2 ${q.correct === oIdx ? 'border-success' : 'border-border/50'}`} />
                                                        ))}
                                                    </div>
                                                    
                                                    <div className="flex items-center justify-between">
                                                        <label className="text-muted-foreground">Correct Option Index (0-3):</label>
                                                        <input type="number" min="0" max="3" value={q.correct} onChange={e => {
                                                            const qs = [...newQuiz.questions];
                                                            qs[qIdx].correct = parseInt(e.target.value);
                                                            setNewQuiz({ ...newQuiz, questions: qs });
                                                        }} className="w-12 bg-background border border-border/50 rounded px-2 py-1" />
                                                    </div>
                                                </div>
                                            ))}
                                            
                                            <button type="button" onClick={() => setNewQuiz({...newQuiz, questions: [...newQuiz.questions, { question: "", options: ["", "", "", ""], correct: 0 }]})} className="text-accent hover:underline font-bold">+ Add Another Question</button>

                                            <div className="flex gap-2 pt-4">
                                                <button type="submit" className="flex-1 py-3 bg-accent text-white font-bold rounded-xl text-sm">Save Quiz</button>
                                                <button type="button" onClick={() => setAddingQuiz(false)} className="px-6 py-3 bg-secondary rounded-xl font-bold text-sm">Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-4 mb-8">
                                        {lessons.map((lesson, idx) => (
                                            <div key={lesson.id} className="flex items-center justify-between p-4 rounded-2xl bg-background border border-border/40 group hover:border-primary/40 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-xs">{idx + 1}</div>
                                                    <div>
                                                        <p className="text-sm font-bold text-foreground">{lesson.title}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{lesson.type} • {lesson.duration}</span>
                                                            {lesson.notes_url && <span className="text-[8px] bg-indigo-500/10 text-indigo-500 px-1.5 py-0.5 rounded font-black uppercase">Notes ✓</span>}
                                                            {lesson.resources_url && <span className="text-[8px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-black uppercase">Resources ✓</span>}
                                                        </div>
                                                    </div>
                                                </div>
                                                <button onClick={() => handleDeleteLesson(lesson.id)} className="p-2 opacity-0 group-hover:opacity-100 hover:text-destructive transition-all">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {!addingLesson ? (
                                        <button onClick={() => setAddingLesson(true)} className="w-full py-4 rounded-2xl border-2 border-dashed border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary">
                                            <Plus className="w-5 h-5" /> Add New Lesson
                                        </button>
                                    ) : (
                                        <form onSubmit={handleAddLesson} className="space-y-4 p-6 rounded-3xl bg-primary/5 border border-primary/20">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2 space-y-1">
                                                    <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1">Lesson Title</label>
                                                    <input required placeholder="e.g. Introduction to Hooks" value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} className="w-full bg-background border border-border/50 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none" />
                                                </div>
                                                
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1">Duration</label>
                                                    <input required placeholder="10:00" value={newLesson.duration} onChange={e => setNewLesson({ ...newLesson, duration: e.target.value })} className="w-full bg-background border border-border/50 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none" />
                                                </div>
                                                
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1">Type</label>
                                                    <select value={newLesson.type} onChange={e => setNewLesson({ ...newLesson, type: e.target.value })} className="w-full bg-background border border-border/50 rounded-xl px-4 py-3 text-sm outline-none">
                                                        <option value="video">Video Lesson</option>
                                                        <option value="quiz">Quiz (Basic)</option>
                                                        <option value="practice">Hands-on Practice</option>
                                                    </select>
                                                </div>

                                                {newLesson.type === 'video' && (
                                                    <div className="col-span-2 space-y-1">
                                                        <label className="text-[10px] font-black uppercase text-primary tracking-widest ml-1">Video Source URL</label>
                                                        <input required placeholder="https://youtube.com/watch?v=..." value={newLesson.video_url} onChange={e => setNewLesson({ ...newLesson, video_url: e.target.value })} className="w-full bg-background border border-border/50 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none" />
                                                    </div>
                                                )}

                                                <div className="space-y-1 text-indigo-600">
                                                    <label className="text-[10px] font-black uppercase text-indigo-500 tracking-widest ml-1">Lecture Notes Link</label>
                                                    <input placeholder="PDF/Doc URL (Optional)" value={newLesson.notes_url} onChange={e => setNewLesson({ ...newLesson, notes_url: e.target.value })} className="w-full bg-background border border-indigo-500/20 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none" />
                                                </div>

                                                <div className="space-y-1 text-emerald-600">
                                                    <label className="text-[10px] font-black uppercase text-emerald-500 tracking-widest ml-1">Extra Resources</label>
                                                    <input placeholder="GitHub/Drive (Optional)" value={newLesson.resources_url} onChange={e => setNewLesson({ ...newLesson, resources_url: e.target.value })} className="w-full bg-background border border-emerald-500/20 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-sm">Save Lesson</button>
                                                <button type="button" onClick={() => setAddingLesson(false)} className="px-6 py-3 bg-secondary rounded-xl font-bold text-sm">Cancel</button>
                                            </div>
                                        </form>
                                    )}
                                </>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Create Course Modal */}
            <AnimatePresence>
                {isAddingCourse && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !isSubmitting && setIsAddingCourse(false)} className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-lg glass-card rounded-[40px] border border-border/40 shadow-2xl p-10">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-foreground">Create Course</h2>
                                    <p className="text-sm text-muted-foreground font-medium mt-1">Design a new learning experience</p>
                                </div>
                                <button disabled={isSubmitting} onClick={() => setIsAddingCourse(false)} className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-50"><X className="w-5 h-5" /></button>
                            </div>

                            <form onSubmit={handleCreateCourse} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase text-muted-foreground tracking-widest ml-1">Course Title</label>
                                    <input
                                        required
                                        placeholder="e.g. Advanced React Architecture"
                                        value={newCourse.title}
                                        onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                        className="w-full bg-secondary/30 border border-border/50 rounded-2xl px-5 py-4 text-sm font-medium outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase text-muted-foreground tracking-widest ml-1">Description</label>
                                    <textarea
                                        required
                                        rows={4}
                                        placeholder="What will students learn?"
                                        value={newCourse.description}
                                        onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                        className="w-full bg-secondary/30 border border-border/50 rounded-2xl px-5 py-4 text-sm font-medium resize-none outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase text-muted-foreground tracking-widest ml-1">Category</label>
                                    <select value={newCourse.category} onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })} className="w-full bg-secondary/30 border border-border/50 rounded-2xl px-5 py-4 text-sm font-medium outline-none">
                                        <option>Development</option>
                                        <option>Design</option>
                                        <option>Business</option>
                                        <option>AI & Data Science</option>
                                        <option>Marketing</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? <Plus className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                                    {isSubmitting ? "Publishing..." : "Publish Course"}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
