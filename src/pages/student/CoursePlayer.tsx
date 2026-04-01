import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/services/api";
import { PlayCircle, CheckCircle, Lock, ChevronLeft, FileText, Download, MessageSquare, Bot, Award, Send, X } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import axios from "axios";

export default function CoursePlayer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeLesson, setActiveLesson] = useState(0);
    const [isCompleting, setIsCompleting] = useState(false);
    const [lessons, setLessons] = useState<any[]>([]);

    // Features State
    const [activeTab, setActiveTab] = useState<'content' | 'discussion' | 'chat'>('content');
    const [comments, setComments] = useState<any[]>([]);
    const [newComment, setNewComment] = useState("");
    const [chatMessages, setChatMessages] = useState<any[]>([{ role: 'bot', text: 'Hi! I am your AI Study Buddy. Ask me anything about this course!' }]);
    const [chatInput, setChatInput] = useState("");
    const [isGeneratingCert, setIsGeneratingCert] = useState(false);
    const [certificate, setCertificate] = useState<any>(null);

    useEffect(() => {
        const fetchCourseAndLessons = async () => {
            try {
                const [courseRes, lessonsRes, progressRes] = await Promise.all([
                    api.get(`/courses/${id}`),
                    api.get(`/courses/${id}/lessons`),
                    api.get(`/student/progress/${id}`).catch(() => ({ data: { progress: 0 } }))
                ]);
                const currentProgress = progressRes.data?.progress || 0;
                setCourse({ ...courseRes.data, progress: currentProgress });
                setLessons(lessonsRes.data);

                if (currentProgress > 0 && lessonsRes.data.length > 0) {
                    const lessonIdx = currentProgress >= 100 
                        ? lessonsRes.data.length - 1 
                        : Math.min(Math.floor((currentProgress / 100) * lessonsRes.data.length), lessonsRes.data.length - 1);
                    setActiveLesson(lessonIdx);
                }
            } catch (error) {
                console.error("Failed to load course", error);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchCourseAndLessons();
    }, [id]);

    useEffect(() => {
        if (activeTab === 'discussion' && lessons[activeLesson]) {
            fetchComments();
        }
    }, [activeTab, activeLesson]);

    const fetchComments = async () => {
        try {
            const res = await api.get(`/comments/lesson/${lessons[activeLesson].id}`);
            setComments(res.data);
        } catch (error) {
            console.error("Failed to load comments");
        }
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        try {
            const res = await api.post(`/comments/lesson/${lessons[activeLesson].id}`, { text: newComment });
            setComments([res.data, ...comments]);
            setNewComment("");
        } catch (error) {
            console.error("Failed to post comment");
        }
    };

    const handleChat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        
        const userMsg = { role: 'user', text: chatInput };
        setChatMessages([...chatMessages, userMsg]);
        setChatInput("");

        try {
            // Simulated AI for now, could call ML service
            setTimeout(async () => {
                try {
                    const mlRes = await axios.post(`${import.meta.env.VITE_ML_SERVICE_URL || 'http://localhost:8000'}/chat-assistant`, {
                        message: userMsg.text,
                        course_id: course.id
                    });
                    const botMsg = { role: 'bot', text: mlRes.data.answer };
                    setChatMessages(prev => [...prev, botMsg]);
                } catch (err) {
                    const botMsg = { role: 'bot', text: `That's a great question about "${lessons[activeLesson].title}". I'm here to help you navigate through the lessons and exercises!` };
                    setChatMessages(prev => [...prev, botMsg]);
                }
            }, 600);
        } catch (error) {
            console.error("Chat error");
        }
    };

    const handleDownloadCert = async () => {
        setIsGeneratingCert(true);
        try {
            const res = await api.get(`/student/certificate/${id}`);
            setCertificate(res.data);
        } catch (error: any) {
            alert(error.response?.data?.message || "Please complete the course first!");
        } finally {
            setIsGeneratingCert(false);
        }
    };

    const downloadPDF = async () => {
        const input = document.getElementById('certificate-to-download');
        if (!input) return;
        
        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#ffffff"
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('l', 'mm', 'a4');
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${course.title}-Certificate.pdf`);
        } catch (error) {
            console.error("PDF generation failed", error);
            alert("Failed to generate PDF. Please try again.");
        }
    };

    const handleMarkComplete = async () => {
        if (!course || lessons.length === 0) return;
        
        setIsCompleting(true);
        try {
            // Simple logic: progress is (activeLesson + 1) / totalLessons * 100
            const newProgress = Math.min(Math.round(((activeLesson + 1) / lessons.length) * 100), 100);
            await api.put('/student/progress', { courseId: course.id, progress: newProgress });
            
            setCourse({ ...course, progress: newProgress });
            
            if (activeLesson < lessons.length - 1) {
                setActiveLesson(activeLesson + 1);
            }
        } catch (error) {
            console.error("Failed to update progress", error);
        } finally {
            setIsCompleting(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading course content...</div>;
    if (!course) return <div className="p-8 text-center">Course not found</div>;

    return (
        <div className="flex h-[calc(100vh-4rem)]">
            {/* Sidebar - Lesson List */}
            <div className="w-80 border-r border-border bg-card/50 overflow-y-auto hidden md:block">
                <div className="p-4 border-b border-border">
                    <button
                        onClick={() => navigate('/student')}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
                    >
                        <ChevronLeft className="w-4 h-4" /> Back to Dashboard
                    </button>
                    <h2 className="font-semibold text-lg leading-tight">{course.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1">5 Lessons • 1h 15m</p>
                </div>
                <div className="py-2">
                    {lessons.map((lesson, idx) => (
                        <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(idx)}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-secondary/50 transition-colors ${activeLesson === idx ? "bg-secondary border-r-2 border-primary" : ""
                                }`}
                        >
                            <div className="mt-1">
                                {(course.progress >= 100 || idx < activeLesson) ? (
                                    <CheckCircle className="w-4 h-4 text-success" />
                                ) : idx === activeLesson ? (
                                    <PlayCircle className="w-4 h-4 text-primary" />
                                ) : (
                                    <Lock className="w-4 h-4 text-muted-foreground" />
                                )}
                            </div>
                            <div>
                                <p className={`text-sm font-medium ${activeLesson === idx ? "text-foreground" : "text-muted-foreground"}`}>
                                    {idx + 1}. {lesson.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-border text-muted-foreground uppercase">{lesson.type}</span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content - Video Player */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto p-6">
                    <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl relative group">
                        {/* Mock Video Player */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className="w-16 h-16 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center shadow-lg"
                            >
                                <PlayCircle className="w-8 h-8 ml-1" />
                            </motion.button>
                        </div>
                        {lessons.length > 0 && (
                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="text-white text-sm font-medium">{lessons[activeLesson].title}</div>
                                <div className="text-white/70 text-xs">{lessons[activeLesson].duration}</div>
                            </div>
                        )}
                    </div>

                    <div className="mt-8 space-y-6">
                        {lessons.length > 0 ? (
                            <>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h1 className="text-2xl font-bold text-foreground">
                                            {lessons[activeLesson].title}
                                            {course.progress >= 100 && (
                                                <span className="ml-3 text-xs font-black bg-success/20 text-success px-3 py-1 rounded-full uppercase tracking-widest align-middle">
                                                    Completed 🎓
                                                </span>
                                            )}
                                        </h1>
                                        <p className="text-muted-foreground mt-2">{course.description}</p>
                                    </div>
                                    {course.progress >= 100 && (
                                        <button 
                                            onClick={handleDownloadCert}
                                            className="px-4 py-2 rounded-xl bg-xp text-white font-bold text-xs flex items-center gap-2 animate-pulse"
                                        >
                                            <Award className="w-4 h-4" /> Download Certificate
                                        </button>
                                    )}
                                </div>

                                {/* Tabs */}
                                <div className="flex gap-8 border-b border-border">
                                    <button onClick={() => setActiveTab('content')} className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'content' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>Resources</button>
                                    <button onClick={() => setActiveTab('discussion')} className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'discussion' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>Discussion</button>
                                    <button onClick={() => setActiveTab('chat')} className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'chat' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>AI Study Buddy</button>
                                </div>

                                {activeTab === 'content' && (
                                    <div className="flex flex-wrap gap-4 pb-4">
                                        <a
                                            href={lessons[activeLesson].notes_url || "#"}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all ${lessons[activeLesson].notes_url ? 'bg-secondary text-secondary-foreground hover:bg-secondary/70' : 'bg-secondary/20 text-muted-foreground cursor-not-allowed'}`}
                                        >
                                            <FileText className="w-4 h-4" /> Lecture Notes
                                        </a>
                                        <a
                                            href={lessons[activeLesson].resources_url || "#"}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all ${lessons[activeLesson].resources_url ? 'bg-secondary text-secondary-foreground hover:bg-secondary/70' : 'bg-secondary/20 text-muted-foreground cursor-not-allowed'}`}
                                        >
                                            <Download className="w-4 h-4" /> Resources
                                        </a>
                                        
                                        <button 
                                            disabled={isCompleting || course.progress >= 100}
                                            onClick={handleMarkComplete}
                                            className="ml-auto px-6 py-2 rounded-xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
                                        >
                                            {isCompleting ? "Saving..." : (course.progress >= 100 ? "Course Completed ✓" : (activeLesson === lessons.length - 1 ? "Complete Course" : "Mark as Complete"))}
                                        </button>
                                    </div>
                                )}

                                {activeTab === 'discussion' && (
                                    <div className="space-y-6">
                                        <form onSubmit={handleAddComment} className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold">U</div>
                                            <div className="flex-1 space-y-2">
                                                <textarea 
                                                    placeholder="Ask a question or share your thoughts..."
                                                    value={newComment}
                                                    onChange={e => setNewComment(e.target.value)}
                                                    className="w-full bg-secondary/30 rounded-xl p-4 text-sm resize-none outline-none focus:ring-2 focus:ring-primary/20"
                                                />
                                                <button type="submit" className="px-4 py-2 bg-primary text-white font-bold rounded-lg text-xs">Post Question</button>
                                            </div>
                                        </form>

                                        <div className="space-y-4">
                                            {comments.map(comment => (
                                                <div key={comment.id} className="flex gap-4 p-4 glass-card rounded-2xl border border-border/50">
                                                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl">{comment.user_id?.avatar || '👤'}</div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-sm">{comment.user_id?.name}</span>
                                                            <span className="text-[10px] text-muted-foreground uppercase font-black">{format(new Date(comment.created_at), 'MMM dd')}</span>
                                                        </div>
                                                        <p className="text-sm text-foreground mt-1">{comment.text}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {comments.length === 0 && <p className="text-center py-10 text-muted-foreground text-sm italic">No discussions yet. Be the first to ask!</p>}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'chat' && (
                                    <div className="h-[400px] flex flex-col bg-card/50 rounded-2xl border border-border/50 overflow-hidden">
                                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                            {chatMessages.map((msg, i) => (
                                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-secondary text-foreground rounded-tl-none'}`}>
                                                        {msg.text}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <form onSubmit={handleChat} className="p-4 bg-background/50 flex gap-2">
                                            <input 
                                                placeholder="Ask Study Buddy..."
                                                value={chatInput}
                                                onChange={e => setChatInput(e.target.value)}
                                                className="flex-1 bg-secondary/30 rounded-xl px-4 py-2 text-sm outline-none"
                                            />
                                            <button type="submit" className="p-2 bg-primary text-white rounded-xl"><Send className="w-4 h-4" /></button>
                                        </form>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12 glass-card rounded-2xl border border-dashed border-border/50">
                                <PlayCircle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-foreground">No content yet</h3>
                                <p className="text-sm text-muted-foreground">The instructor hasn't uploaded any lessons for this course yet. Check back soon!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Certificate Modal */}
            <AnimatePresence>
                {certificate && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCertificate(null)} className="absolute inset-0 bg-background/90 backdrop-blur-md" />
                        <motion.div 
                            id="certificate-to-download"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }} 
                            animate={{ opacity: 1, scale: 1, y: 0 }} 
                            exit={{ opacity: 0, scale: 0.9, y: 20 }} 
                            className="relative w-full max-w-4xl aspect-[1.414/1] bg-white text-[#1a1a1a] shadow-2xl rounded-sm p-16 border-[12px] border-double border-xp/20 flex flex-col items-center justify-center space-y-8 text-center overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 flex gap-2 no-print">
                                <button 
                                    onClick={downloadPDF}
                                    className="p-2 bg-xp text-white rounded-lg hover:bg-xp/80 transition-colors flex items-center gap-2 text-xs font-bold"
                                >
                                    <Download className="w-4 h-4" /> Download PDF
                                </button>
                                <button onClick={() => setCertificate(null)} className="p-2 text-muted-foreground hover:bg-secondary rounded-lg"><X className="w-6 h-6" /></button>
                            </div>
                            
                            <div className="space-y-2">
                                <Award className="w-20 h-20 text-xp mx-auto mb-4" />
                                <h4 className="text-xp font-black tracking-widest uppercase text-lg">Certificate of Achievement</h4>
                                <div className="h-0.5 w-40 bg-xp/30 mx-auto" />
                            </div>

                            <div className="space-y-4">
                                <p className="text-xl italic font-serif">This is to certify that</p>
                                <h1 className="text-5xl font-black tracking-tight">{certificate.student_name}</h1>
                                <p className="text-xl italic font-serif">has successfully completed the course</p>
                                <h2 className="text-3xl font-bold text-xp">{certificate.course_title}</h2>
                            </div>

                            <div className="pt-12 grid grid-cols-2 gap-24 w-full px-24">
                                <div className="border-t border-black/20 pt-2">
                                    <p className="text-xs uppercase font-bold tracking-widest">Date of Completion</p>
                                    <p className="text-sm font-medium">{format(new Date(certificate.completion_date), 'MMMM dd, yyyy')}</p>
                                </div>
                                <div className="border-t border-black/20 pt-2">
                                    <p className="text-xs uppercase font-bold tracking-widest">Certificate ID</p>
                                    <p className="text-sm font-medium font-mono uppercase">{certificate.certificate_id}</p>
                                </div>
                            </div>

                            <div className="absolute bottom-8 right-8 grayscale opacity-20 transform -rotate-12">
                                <img src="/logo.png" alt="Logo" className="w-24 h-24" />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
