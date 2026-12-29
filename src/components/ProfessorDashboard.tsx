import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, CheckCircle2, ChevronRight, Check, Tag, Bell, Download } from 'lucide-react';
import { useAppContext } from '../context';
import { Avatar } from './Avatar';
import { AlertLog } from '../types';

export function ProfessorDashboard() {
  const { techniques, students, validateTechniqueForStudents, getIdToken } = useAppContext();
  
  // Wizard State
  const [step, setStep] = useState(1);
  const [sessionType, setSessionType] = useState('Clase');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [attendees, setAttendees] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alertLogs, setAlertLogs] = useState<AlertLog[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = await getIdToken();
        const res = await fetch('/api/alert-logs', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
          setAlertLogs(await res.json());
        }
      } catch (e) {
        console.error("Error fetching alert logs:", e);
      }
    };
    
    fetchLogs();
  }, [step, getIdToken]);

  const filteredTechniques = techniques.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggleAttendee = (id: string) => {
    setAttendees(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleValidate = async () => {
    if (!selectedTech || attendees.size === 0) return;
    setSaving(true);
    setError(null);
    try {
      await validateTechniqueForStudents(Array.from(attendees), selectedTech, sessionType);
      setStep(3);
    } catch {
      setError('No se pudo guardar la validación. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const resetFlow = () => {
    setStep(1);
    setSearchQuery('');
    setSelectedTech(null);
    setAttendees(new Set());
    setError(null);
  };

  return (
    <div className="w-full mx-auto flex flex-col relative">
      {/* Header */}
      <header className="px-6 py-5 border-b border-line shrink-0 bg-page">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-ink">Panel del Profesor</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 w-24" role="img" aria-label={`Paso ${step} de 3`}>
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-1.5 flex-1 rounded-full ${step >= i ? 'bg-accent' : 'bg-sheet'}`} />
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto relative w-full p-6">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: CREATE CLASS */}
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-8"
              >
                <section>
                  <h2 className="text-sm font-medium text-soft mb-4">1. Tipo de Sesión</h2>
                  <div className="flex flex-wrap md:flex-nowrap gap-3">
                    {['Clase', 'Seminario', 'Open Mat'].map(type => (
                      <button
                        key={type}
                        onClick={() => setSessionType(type)}
                        aria-pressed={sessionType === type}
                        className={`flex-1 min-w-[120px] py-4 px-4 rounded-xl text-sm font-bold transition-all ${
                          sessionType === type 
                            ? 'bg-accent text-on-accent ' 
                            : 'bg-sheet text-ink hover:bg-line'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="flex-1">
                  <h2 className="text-sm font-medium text-soft mb-4">2. Técnica Central del Día</h2>
                  <div className="relative mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-soft" />
                    <input 
                      type="search" 
                      aria-label="Buscar técnica"
                      placeholder="Buscar por nombre o etiqueta..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-sheet border border-line rounded-2xl py-4 pl-12 pr-4 text-base focus:outline-none focus:border-accent/50 transition-colors placeholder:text-soft"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredTechniques.map(tech => (
                      <button
                        key={tech.id}
                        onClick={() => setSelectedTech(tech.id)}
                        aria-pressed={selectedTech === tech.id}
                        className={`flex flex-col items-start p-5 rounded-2xl border text-left transition-all ${
                          selectedTech === tech.id 
                            ? 'bg-well border-accent' 
                            : 'bg-sheet border-transparent hover:bg-line'
                        }`}
                      >
                        <span className="font-semibold text-ink mb-3 text-lg">{tech.name}</span>
                        <div className="flex flex-wrap gap-2">
                          {tech.tags.map(tag => (
                            <span key={tag} className="flex items-center gap-1 text-sm font-medium bg-well text-soft px-2 py-1 rounded-md">
                              <Tag className="w-3 h-3" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Alert Logs */}
                <section className="mt-6 border-t border-line pt-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-accent" />
                      <h2 className="text-sm font-medium text-soft ">Alertas de rendimiento</h2>
                    </div>
                    {alertLogs.length > 0 && (
                      <button
                        onClick={() => {
                          const headers = "Fecha,Estudiante,Mensaje\n";
                          const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
                          const rows = alertLogs.map(log => [new Date(log.date).toLocaleString(), log.studentName, log.message].map(cell).join(",")).join("\n");
                          const csv = headers + rows;
                          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement("a");
                          link.setAttribute("href", url);
                          link.setAttribute("download", `alert_logs_${new Date().toISOString().split('T')[0]}.csv`);
                          link.style.visibility = 'hidden';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="text-sm flex items-center gap-1.5 px-3 py-1.5 bg-sheet text-ink border border-line rounded-lg hover:bg-line transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Descargar CSV
                      </button>
                    )}
                  </div>
                  {alertLogs.length === 0 ? (
                    <p className="text-sm text-soft">No se han enviado alertas recientes.</p>
                  ) : (
                    <div className="space-y-3">
                      {alertLogs.map(log => (
                        <div key={log.id} className="bg-sheet rounded-xl p-4 border border-line flex flex-col gap-1">
                          <div className="flex items-center justify-between text-sm text-soft mb-1">
                            <span className="font-semibold text-ink">{log.studentName}</span>
                            <span>{new Date(log.date).toLocaleString()}</span>
                          </div>
                          <p className="text-sm text-ink leading-relaxed">{log.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {/* STEP 2: ATTENDANCE & VALIDATION */}
            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="mb-8 p-5 bg-sheet rounded-2xl border border-line">
                  <h2 className="text-sm font-medium text-soft mb-2">Técnica Seleccionada</h2>
                  <p className="text-2xl font-bold text-accent">{techniques.find(t => t.id === selectedTech)?.name}</p>
                </div>

                <h2 className="text-sm font-medium text-soft mb-4">Asistencia & Validación Masiva</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {students.length === 0 && <p className="text-soft col-span-full">Aún no hay alumnos registrados.</p>}
                  {students.map(student => {
                    const isPresent = attendees.has(student.uid);
                    return (
                      <button
                        key={student.uid}
                        onClick={() => toggleAttendee(student.uid)}
                        aria-pressed={isPresent}
                        className={`w-full flex items-center p-4 rounded-2xl transition-all border ${
                          isPresent 
                            ? 'bg-sheet border-accent/30 ' 
                            : 'bg-sheet border-transparent hover:bg-line'
                        }`}
                      >
                        <Avatar name={student.name} src={student.avatar} className="w-14 h-14" />
                        <div className="ml-4 text-left flex-1">
                          <p className={`font-bold text-lg ${isPresent ? 'text-ink' : 'text-ink'}`}>{student.name}</p>
                          <p className="text-sm text-soft mt-0.5">Cinturón {student.belt}</p>
                        </div>
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isPresent ? 'bg-accent border-accent text-on-accent' : 'border-line'
                        }`}>
                          {isPresent && <Check className="w-5 h-5" strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 3: CONFIRMATION */}
            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center h-full text-center pt-12"
              >
                <div className="w-28 h-28 bg-well rounded-full flex items-center justify-center mb-8">
                  <CheckCircle2 className="w-16 h-16 text-accent" />
                </div>
                <h2 className="text-3xl font-bold text-ink mb-3">Clase Registrada</h2>
                <p className="text-soft mb-10 text-lg max-w-md mx-auto">
                  Has marcado la asistencia de <strong className="text-ink">{attendees.size} alumnos</strong> y validado la técnica en sus bitácoras.
                </p>
                
                <div className="w-full max-w-md mx-auto bg-sheet rounded-2xl p-6 mb-8 text-left border border-line">
                  <p className="text-sm text-soft mb-2">Resumen de la sesión</p>
                  <p className="font-bold text-ink text-xl mb-6">{techniques.find(t => t.id === selectedTech)?.name}</p>
                  
                  <p className="text-sm text-soft mb-3">Alumnos validados</p>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(attendees).map(id => {
                      const student = students.find(s => s.uid === id);
                      return student ? (
                        <div key={id} className="flex items-center gap-2 bg-well px-3 py-1.5 rounded-full border border-line">
                          <Avatar name={student.name} src={student.avatar} className="w-6 h-6 text-[10px]" />
                          <span className="text-sm font-medium text-ink">{student.name.split(' ')[0]}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-20 w-full border-t border-line bg-page p-4 pointer-events-none md:bottom-0">
        <div className="max-w-2xl mx-auto pointer-events-auto">
          {error && <p role="alert" className="text-sm text-danger bg-page border border-danger rounded-lg px-3 py-2 mb-3">{error}</p>}
          {step === 1 && (
            <button 
              disabled={!selectedTech}
              onClick={() => setStep(2)}
              className="w-full bg-accent disabled:bg-sheet disabled:text-soft text-on-accent font-bold py-5 rounded-2xl flex items-center justify-center gap-2 transition-all   disabled:shadow-none "
            >
              Siguiente Paso
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          {step === 2 && (
            <button 
              disabled={attendees.size === 0 || saving}
              onClick={handleValidate}
              className="w-full bg-accent disabled:bg-sheet disabled:text-soft text-on-accent font-bold py-5 rounded-2xl flex items-center justify-center gap-2 transition-all   disabled:shadow-none "
            >
              {saving ? 'Guardando…' : `Validar Técnica (${attendees.size})`}
              <CheckCircle2 className="w-5 h-5" />
            </button>
          )}
          {step === 3 && (
            <button 
              onClick={resetFlow}
              className="w-full bg-sheet text-ink font-bold py-5 rounded-2xl transition-all hover:bg-line "
            >
              Registrar Nueva Clase
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
