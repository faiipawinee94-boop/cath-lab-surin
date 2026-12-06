import React, { useState, useMemo, useEffect } from 'react';
import { 
  PhoneCall, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar as CalendarIcon, 
  Plus, 
  Search, 
  Stethoscope, 
  Trash2,
  BarChart2,
  HeartPulse,
  Settings,
  RefreshCw,
  Link2,
  Edit3,
  CalendarX,
  UserCheck,
  Zap,
  ClipboardList,
  Activity,
  CircleDot,
  BatteryCharging,
  RotateCcw,
  X,
  Phone,
  AlertCircle,
  Check,
  FileText,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Lock,
  User,
  Eye,
  EyeOff,
  LogOut
} from 'lucide-react';

// --- HELPER FUNCTIONS FOR THAI DATE ---
const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const THAI_DAYS_FULL = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];

const formatThaiShortDate = (isoDateStr) => {
  if (!isoDateStr) return '';
  if (!isoDateStr.includes('-')) return isoDateStr;
  const parts = isoDateStr.split('-');
  if (parts.length !== 3) return isoDateStr;
  const year = parseInt(parts[0], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (isNaN(year) || isNaN(monthIdx) || isNaN(day) || !THAI_MONTHS_SHORT[monthIdx]) return isoDateStr;
  const thaiYearShort = (year + 543).toString().slice(-2);
  return `${day} ${THAI_MONTHS_SHORT[monthIdx]} ${thaiYearShort}`;
};

// แปลงวันที่รูปแบบไทย (เช่น "30 ต.ค. 69") กลับเป็น ISO Date ("YYYY-MM-DD") สำหรับ input type="date"
const parseThaiDateToIso = (dateStr) => {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  const parts = dateStr.trim().split(/[\s/-]+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    let year = parseInt(parts[2], 10);
    if (year < 100) year += 2000;
    if (year > 2500) year -= 543;

    const mIdx = THAI_MONTHS_SHORT.findIndex(m => parts[1].includes(m));
    const month = mIdx !== -1 ? mIdx + 1 : parseInt(parts[1], 10);

    if (!isNaN(day) && !isNaN(month) && !isNaN(year) && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  return new Date().toISOString().split('T')[0];
};

// แปลงเวลาที่บันทึกไว้เป็นรูปแบบ "HH:MM" สำหรับ input type="time"
const parseTimeToInput = (timeStr) => {
  if (!timeStr) return '10:00';
  const match = timeStr.match(/(\d{1,2})[:.](\d{2})/);
  if (match) {
    const hh = String(Math.min(23, Math.max(0, parseInt(match[1], 10)))).padStart(2, '0');
    const mm = String(Math.min(59, Math.max(0, parseInt(match[2], 10)))).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  return '10:00';
};

// แปลงเวลาจาก input type="time" ("HH:MM") เป็นรูปแบบไทย ("HH.MM น.")
const formatThaiTime = (timeInput) => {
  if (!timeInput) return '';
  const match = timeInput.match(/(\d{1,2}):(\d{2})/);
  if (match) {
    const hh = String(parseInt(match[1], 10)).padStart(2, '0');
    const mm = String(parseInt(match[2], 10)).padStart(2, '0');
    return `${hh}.${mm} น.`;
  }
  return timeInput;
};

// สร้างวันที่อ้างอิงจากวันนี้ (เพื่อให้เห็นข้อมูลทั้งในเดือนปัจจุบันและตารางสัปดาห์ทันทีที่เปิดเว็บ)
const getRelativeIsoDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// --- MOCK INITIAL DATA ---
const MOCK_INITIAL_DATA = [
  // ข้อมูลตัวอย่างในเดือนปัจจุบัน & รอบสัปดาห์นี้ (แสดงผลทันทีเมื่อเปิดเว็บ)
  {
    id: 101, seq: 1, apptDate: getRelativeIsoDate(0), formattedApptDate: formatThaiShortDate(getRelativeIsoDate(0)), hn: '000812345',
    name: 'นายสมชาย ใจดีมีสุข', rights: 'บัตรทอง', caseDiagnosis: 'NSTEMI', medInstruction: 'งด Clopidogrel 5 วัน',
    procedure: 'CAG±PCI', doctor: 'พ.สนิทพงษ์ ฟองจันทร์สม', phone: '081-2345678, 089-9988776',
    callDate: formatThaiShortDate(getRelativeIsoDate(-2)), callTime: '09.45 น.', receiver: 'ผู้ป่วย', staff: 'คุณภัทรลภา',
    status: 'โทรสำเร็จ', attendance: 'มาตามนัด', note: 'ยืนยันมาตามนัดเวลา 07.30 น.'
  },
  {
    id: 102, seq: 2, apptDate: getRelativeIsoDate(1), formattedApptDate: formatThaiShortDate(getRelativeIsoDate(1)), hn: '000654321',
    name: 'นางสาววิไลวรรณ รักเรียน', rights: 'เบิกจ่ายตรง', caseDiagnosis: 'Complete Heart Block', medInstruction: '',
    procedure: 'PPM', doctor: 'พ.สุริยะ อุยตระการ', phone: '086-5544332',
    callDate: formatThaiShortDate(getRelativeIsoDate(-1)), callTime: '14.20 น.', receiver: 'บุตรสาว', staff: 'คุณภาวินี',
    status: 'โทรสำเร็จ', attendance: 'ยังไม่ระบุ', note: 'ญาติรับทราบเตรียมตัวนอน รพ.'
  },
  {
    id: 103, seq: 3, apptDate: getRelativeIsoDate(2), formattedApptDate: formatThaiShortDate(getRelativeIsoDate(2)), hn: '000991122',
    name: 'นายบุญมี ศรีสุรินทร์', rights: 'ประกันสังคม', caseDiagnosis: 'Unstable Angina', medInstruction: 'งดยาละลายลิ่มเลือด',
    procedure: 'CAG pre-op', doctor: 'พ.ถาวร ชูชื่นกลิ่น', phone: '092-1122334',
    callDate: '', callTime: '', receiver: '', staff: '',
    status: 'รอติดตาม', attendance: 'ยังไม่ระบุ', note: ''
  },
  // ข้อมูลตั้งต้นจากระบบ CATH LAB SURIN
  {
    id: 1, seq: 4, apptDate: '2026-11-02', formattedApptDate: '2 พ.ย. 69', hn: '724779',
    name: 'นางเล็ก ตินานพ', rights: 'เบิกจ่ายตรง', caseDiagnosis: 'SVT', medInstruction: '',
    procedure: 'EPS ±RFA', doctor: 'พ.สุริยะ อุยตระการ', phone: '089-2826185, 065-9672499',
    callDate: '', callTime: '', receiver: '', staff: '', status: 'รอติดตาม', attendance: 'ยังไม่ระบุ', note: ''
  },
  {
    id: 4, seq: 5, apptDate: '2026-11-03', formattedApptDate: '3 พ.ย. 69', hn: '381784',
    name: 'นางอรุณศรี แซ่จิว', rights: 'เบิกจ่ายตรง', caseDiagnosis: 'TVD s/p RCA', medInstruction: '',
    procedure: 'Stage PCI', doctor: 'พ.สนิทพงษ์ ฟองจันทร์สม', phone: '089-7573785, 089-6929551',
    callDate: '30 ต.ค. 69', callTime: '11.32 น.', receiver: 'พี่สาว', staff: 'คุณภัทรลภา', status: 'โทรสำเร็จ', attendance: 'มาตามนัด', note: ''
  },
  {
    id: 8, seq: 6, apptDate: '2026-11-04', formattedApptDate: '4 พ.ย. 69', hn: '452807',
    name: 'นางเสงี่ยม สอนสงคราม', rights: 'บัตรทอง', caseDiagnosis: 'CHF', medInstruction: 'งด wafarin 30/10/69',
    procedure: 'CAG±PCI', doctor: 'พ.สนิทพงษ์ ฟองจันทร์สม', phone: '093-5488938',
    callDate: '30 ต.ค. 69', callTime: '10.51 น.', receiver: 'บุตรสาว', staff: 'คุณภัทรลภา', status: 'โทรสำเร็จ', attendance: 'มาตามนัด', note: 'งด wafarin 30/10/69'
  },
  {
    id: 13, seq: 7, apptDate: '2026-11-10', formattedApptDate: '10 พ.ย. 69', hn: '000444455',
    name: 'นายจิตวัฒน์ อิงพงษ์พันธ์', rights: 'บัตรทอง', caseDiagnosis: 'DCM', medInstruction: '',
    procedure: 'CAG±PCI', doctor: 'พ.สนิทพงษ์ ฟองจันทร์สม', phone: '095-4141100, 099-9299546',
    callDate: '6 พ.ย. 69', callTime: '10.07 น.', receiver: 'บุตรชาย', staff: 'คุณภาวินี', status: 'โทรสำเร็จ', attendance: 'เลื่อนนัด', note: 'Admit 4/11/69 อยู่ที่ 14/3'
  },
  {
    id: 15, seq: 8, apptDate: '2026-11-11', formattedApptDate: '11 พ.ย. 69', hn: '000744910',
    name: 'นางเงา ม่วงอ่อน', rights: 'บัตรทอง', caseDiagnosis: 'Severe AS', medInstruction: '',
    procedure: 'CAG pre-op', doctor: 'พ.ถาวร ชูชื่นกลิ่น', phone: '085-2005278',
    callDate: '6 พ.ย. 69', callTime: 'ไม่รับสาย', receiver: '', staff: 'คุณภาวินี', status: 'ไม่รับสาย', attendance: 'มาตามนัด', note: 'มาตามนัด'
  }
];

// รายชื่อแพทย์มาตรฐาน
const DOCTOR_LIST = [
  'พ.สนิทพงษ์ ฟองจันทร์สม',
  'พ.ถาวร ชูชื่นกลิ่น',
  'พ.สุริยะ อุยตระการ',
  'พ.ฉลองชัย ทุนดี'
];

// รายชื่อหัตถการมาตรฐาน
const PROCEDURE_LIST = [
  'EPS ±RFA',
  'CAG pre-op',
  'CAG±PCI',
  'Stage PCI',
  'PPM'
];

// สิทธิ์การรักษา
const RIGHTS_LIST = [
  'บัตรทอง',
  'เบิกจ่ายตรง',
  'ประกันสังคม',
  'ชำระเงินเอง',
  'อปท. / รัฐวิสาหกิจ'
];

// บัญชีผู้ใช้งานสำหรับเข้าสู่ระบบ CATH LAB SURIN
const AUTH_ACCOUNTS = [
  {
    username: 'cathlab',
    password: '1234',
    displayName: 'เจ้าหน้าที่ CATH LAB SURIN',
    role: 'Staff'
  },
  {
    username: 'admin',
    password: 'admin',
    displayName: 'ผู้ดูแลระบบ CATH LAB',
    role: 'Admin'
  }
];

export default function App() {
  // Authentication State (ล็อกหน้า Login ไว้ก่อนเข้าใช้งาน)
  const [currentUser, setCurrentUser] = useState(null);
  const [loginInput, setLoginInput] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [patients, setPatients] = useState(MOCK_INITIAL_DATA);
  
  // App Script Config State
  const [scriptUrl, setScriptUrl] = useState('');
  const [isLiveConnection, setIsLiveConnection] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

  // Toast Notification State (แทนการใช้ alert())
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // จัดการการเข้าสู่ระบบ
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const cleanUser = loginInput.username.trim().toLowerCase();
    const cleanPass = loginInput.password.trim();

    const matchedAccount = AUTH_ACCOUNTS.find(
      acc => acc.username.toLowerCase() === cleanUser && acc.password === cleanPass
    );

    if (matchedAccount) {
      setCurrentUser(matchedAccount);
      setLoginError('');
      setLoginInput({ username: '', password: '' });
      showToast(`ยินดีต้อนรับ ${matchedAccount.displayName}`, 'success');
    } else {
      setLoginError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    }
  };

  // จัดการการออกจากระบบ
  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    setLoginError('');
  };

  // Filter & Month State
  const currentMonthValue = new Date().toISOString().substring(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthValue);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Weekly Board Offset (0 = สัปดาห์ปัจจุบัน, -1 = สัปดาห์ก่อน, +1 = สัปดาห์หน้า)
  const [weekOffset, setWeekOffset] = useState(0);

  // Modals State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Add Patient Form State
  const [newPatient, setNewPatient] = useState({
    apptDate: new Date().toISOString().split('T')[0],
    hn: '',
    name: '',
    rights: 'บัตรทอง',
    caseDiagnosis: '',
    medInstruction: '',
    procedureSelect: 'EPS ±RFA',
    customProcedure: '',
    doctorSelect: 'พ.สนิทพงษ์ ฟองจันทร์สม',
    customDoctor: '',
    phone: '',
    note: ''
  });

  // Log Call Modal Form State
  const [logData, setLogData] = useState({
    caseDiagnosis: '',
    medInstruction: '',
    callDate: new Date().toISOString().split('T')[0],
    callTime: '10:00',
    receiver: 'ผู้ป่วย',
    staff: 'คุณภัทรลภา',
    status: 'โทรสำเร็จ',
    attendance: 'ยังไม่ระบุ',
    note: '',
    procedureSelect: 'CAG pre-op',
    customProcedure: '',
    doctorSelect: 'พ.สนิทพงษ์ ฟองจันทร์สม',
    customDoctor: ''
  });

  // Helper สำหรับแปลงวันที่เป็น YYYY-MM
  const getMonthKey = (patient) => {
    if (patient.apptDate && patient.apptDate.length >= 7) return patient.apptDate.substring(0, 7);
    return '';
  };

  // Filtered Patients List
  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      const pMonth = getMonthKey(p);
      const matchesMonth = selectedMonth === 'ALL' || (pMonth && pMonth === selectedMonth);

      const q = searchTerm.trim().toLowerCase();
      const matchesSearch = !q || 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.hn && p.hn.toLowerCase().includes(q)) ||
        (p.phone && p.phone.toLowerCase().includes(q)) ||
        (p.caseDiagnosis && p.caseDiagnosis.toLowerCase().includes(q));
      
      const matchesDoctor = filterDoctor === 'ALL' || p.doctor === filterDoctor;
      const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus || p.attendance === filterStatus;

      return matchesMonth && matchesSearch && matchesDoctor && matchesStatus;
    });
  }, [patients, selectedMonth, searchTerm, filterDoctor, filterStatus]);

  // Metrics Calculations
  const metrics = useMemo(() => {
    const activeList = filteredPatients;
    const total = activeList.length;
    const success = activeList.filter(p => p.status === 'โทรสำเร็จ').length;
    const noAnswer = activeList.filter(p => p.status === 'ไม่รับสาย').length;
    const pending = activeList.filter(p => p.status === 'รอติดตาม').length;
    
    const attended = activeList.filter(p => p.attendance === 'มาตามนัด').length;
    const absent = activeList.filter(p => p.attendance === 'ไม่มาตามนัด').length;
    const postponed = activeList.filter(p => p.attendance === 'เลื่อนนัด').length;

    const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : '0.0';
    const showUpRate = total > 0 ? ((attended / total) * 100).toFixed(1) : '0.0';

    const procCounts = {};
    activeList.forEach(p => {
      const proc = p.procedure || 'อื่นๆ';
      procCounts[proc] = (procCounts[proc] || 0) + 1;
    });

    const docCounts = {};
    activeList.forEach(p => {
      const doc = p.doctor || 'อื่นๆ';
      docCounts[doc] = (docCounts[doc] || 0) + 1;
    });

    return {
      total,
      success,
      noAnswer,
      pending,
      attended,
      absent,
      postponed,
      successRate,
      showUpRate,
      procCounts,
      docCounts
    };
  }, [filteredPatients]);

  // Load Saved Apps Script URL
  useEffect(() => {
    const savedUrl = localStorage.getItem('cathlab_script_url');
    if (savedUrl) {
      setScriptUrl(savedUrl);
    }
  }, []);

  // Save Apps Script URL
  const handleSaveScriptUrl = () => {
    localStorage.setItem('cathlab_script_url', scriptUrl.trim());
    setConnectionStatus({ success: true, message: 'บันทึก Google Apps Script URL เรียบร้อยแล้ว' });
    showToast('บันทึกการตั้งค่า URL เรียบร้อยแล้ว', 'success');
  };

  // Fetch Data from Google Apps Script
  const fetchLiveData = async () => {
    if (!scriptUrl) {
      setConnectionStatus({ success: false, message: 'กรุณากรอก URL ของ Google Apps Script ก่อนดึงข้อมูล' });
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(scriptUrl);
      const json = await res.json();
      if (json.success && json.data) {
        setPatients(json.data);
        setConnectionStatus({ success: true, message: `ดึงข้อมูลล่าสุดเรียบร้อยแล้ว (${json.data.length} รายการ)` });
        showToast('ซิงค์ข้อมูลจาก Google Sheet สำเร็จ', 'success');
      } else {
        setConnectionStatus({ success: false, message: json.error || 'ไม่สามารถโหลดข้อมูลได้' });
      }
    } catch (err) {
      setConnectionStatus({ success: false, message: 'การเชื่อมต่อล้มเหลว ตรวจสอบ URL หรือสิทธิ์การเข้าถึง (Anyone)' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLiveConnection && scriptUrl) {
      fetchLiveData();
    }
  }, [isLiveConnection]);

  // Handle Open Add Modal
  const openAddModal = () => {
    setNewPatient({
      apptDate: new Date().toISOString().split('T')[0],
      hn: '',
      name: '',
      rights: 'บัตรทอง',
      caseDiagnosis: '',
      medInstruction: '',
      procedureSelect: 'EPS ±RFA',
      customProcedure: '',
      doctorSelect: 'พ.สนิทพงษ์ ฟองจันทร์สม',
      customDoctor: '',
      phone: '',
      note: ''
    });
    setIsAddModalOpen(true);
  };

  // Handle Add Patient Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const finalProcedure = newPatient.procedureSelect === 'อื่นๆ' 
      ? (newPatient.customProcedure.trim() || 'อื่นๆ') 
      : newPatient.procedureSelect;
    const finalDoctor = newPatient.doctorSelect === 'อื่นๆ' 
      ? (newPatient.customDoctor.trim() || 'อื่นๆ') 
      : newPatient.doctorSelect;
    
    const newEntry = {
      id: Date.now(),
      seq: patients.length + 1,
      apptDate: newPatient.apptDate,
      formattedApptDate: formatThaiShortDate(newPatient.apptDate),
      hn: newPatient.hn.trim(),
      name: newPatient.name.trim(),
      rights: newPatient.rights,
      caseDiagnosis: newPatient.caseDiagnosis.trim(),
      medInstruction: newPatient.medInstruction.trim(),
      procedure: finalProcedure,
      doctor: finalDoctor,
      phone: newPatient.phone.trim(),
      callDate: '',
      callTime: '',
      receiver: '',
      staff: '',
      status: 'รอติดตาม',
      attendance: 'ยังไม่ระบุ',
      note: newPatient.note.trim()
    };

    if (isLiveConnection && scriptUrl) {
      setIsLoading(true);
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'addRecord', patient: newEntry })
        });
        await fetchLiveData();
        showToast('เพิ่มรายชื่อผู้ป่วยลง Google Sheet เรียบร้อย', 'success');
      } catch (err) {
        showToast('เกิดข้อผิดพลาดในการบันทึกลง Google Sheet', 'error');
      } finally {
        setIsLoading(false);
      }
    } else {
      setPatients([newEntry, ...patients]);
      showToast(`เพิ่มข้อมูลผู้ป่วย ${newEntry.name} เรียบร้อยแล้ว`, 'success');
    }
    setIsAddModalOpen(false);
  };

  // Open Log Modal
  const handleOpenLogModal = (patient) => {
    setSelectedPatient(patient);
    const isStandardProc = PROCEDURE_LIST.includes(patient.procedure);
    const isStandardDoc = DOCTOR_LIST.includes(patient.doctor);

    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setLogData({
      caseDiagnosis: patient.caseDiagnosis || '',
      medInstruction: patient.medInstruction || '',
      callDate: parseThaiDateToIso(patient.callDate),
      callTime: patient.callTime ? parseTimeToInput(patient.callTime) : currentTimeStr,
      receiver: patient.receiver || 'ผู้ป่วย',
      staff: patient.staff || 'คุณภัทรลภา',
      status: patient.status === 'รอติดตาม' ? 'โทรสำเร็จ' : patient.status,
      attendance: patient.attendance || 'ยังไม่ระบุ',
      note: patient.note || '',
      procedureSelect: isStandardProc ? patient.procedure : 'อื่นๆ',
      customProcedure: isStandardProc ? '' : (patient.procedure || ''),
      doctorSelect: isStandardDoc ? patient.doctor : 'อื่นๆ',
      customDoctor: isStandardDoc ? '' : (patient.doctor || '')
    });
    setIsLogModalOpen(true);
  };

  // Handle Save Log Submit
  const handleSaveLogSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    const finalProcedure = logData.procedureSelect === 'อื่นๆ' 
      ? (logData.customProcedure.trim() || 'อื่นๆ') 
      : logData.procedureSelect;
    const finalDoctor = logData.doctorSelect === 'อื่นๆ' 
      ? (logData.customDoctor.trim() || 'อื่นๆ') 
      : logData.doctorSelect;

    const updatedPatient = {
      ...selectedPatient,
      caseDiagnosis: logData.caseDiagnosis.trim(),
      medInstruction: logData.medInstruction.trim(),
      procedure: finalProcedure,
      doctor: finalDoctor,
      callDate: formatThaiShortDate(logData.callDate),
      callTime: formatThaiTime(logData.callTime),
      receiver: logData.receiver.trim(),
      staff: logData.staff.trim(),
      status: logData.status,
      attendance: logData.attendance,
      note: logData.note.trim()
    };

    if (isLiveConnection && scriptUrl) {
      setIsLoading(true);
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'updateCallLog', patient: updatedPatient })
        });
        await fetchLiveData();
        showToast('อัปเดตผลการโทรลง Google Sheet สำเร็จ', 'success');
      } catch (err) {
        showToast('เกิดข้อผิดพลาดในการอัปเดตลง Google Sheet', 'error');
      } finally {
        setIsLoading(false);
      }
    } else {
      setPatients(patients.map(p => p.id === selectedPatient.id ? updatedPatient : p));
      showToast(`บันทึกการติดตาม ${updatedPatient.name} เรียบร้อยแล้ว`, 'success');
    }
    setIsLogModalOpen(false);
  };

  // Open Delete Modal
  const handleOpenDeleteModal = (patient) => {
    setSelectedPatient(patient);
    setIsDeleteModalOpen(true);
  };

  // Delete Patient Record
  const handleDeleteConfirm = async () => {
    if (!selectedPatient) return;
    if (isLiveConnection && scriptUrl) {
      setIsLoading(true);
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'deleteRecord', id: selectedPatient.id, hn: selectedPatient.hn })
        });
        await fetchLiveData();
        showToast('ลบข้อมูลออกจาก Google Sheet แล้ว', 'success');
      } catch (err) {
        showToast('เกิดข้อผิดพลาดในการลบข้อมูลใน Google Sheet', 'error');
      } finally {
        setIsLoading(false);
      }
    } else {
      setPatients(patients.filter(p => p.id !== selectedPatient.id));
      showToast(`ลบข้อมูล ${selectedPatient.name} เรียบร้อยแล้ว`, 'success');
    }
    setIsDeleteModalOpen(false);
  };

  // Weekly Board Data (7 วัน เริ่มจากวันนี้ + weekOffset * 7)
  const weeklyBoardData = useMemo(() => {
    const parseApptDate = (patient) => {
      if (!patient.apptDate && !patient.formattedApptDate) return null;
      if (patient.apptDate && patient.apptDate.includes('-')) {
        const [y, m, d] = patient.apptDate.split('-').map(Number);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
          return new Date(y, m - 1, d);
        }
      }
      const parts = (patient.formattedApptDate || '').trim().split(/[\s/-]+/);
      if (parts.length >= 3) {
        let day = parseInt(parts[0], 10);
        let month = 0;
        let year = parseInt(parts[2], 10);
        if (year < 100) year += 2000;
        if (year > 2500) year -= 543;
        const mIdx = THAI_MONTHS_SHORT.findIndex(m => parts[1].includes(m));
        month = mIdx !== -1 ? mIdx : (parseInt(parts[1], 10) || 1) - 1;
        return new Date(year, month, day);
      }
      return null;
    };

    const baseDate = new Date();
    baseDate.setHours(0, 0, 0, 0);
    // คำนวณหาวันเสาร์เริ่มต้นของสัปดาห์ (วันเสาร์ = 6 -> offset = 0, วันอาทิตย์ = 0 -> offset = -1, ..., วันศุกร์ = 5 -> offset = -6)
    const dayOfWeek = baseDate.getDay();
    const diffToSaturday = dayOfWeek === 6 ? 0 : -(dayOfWeek + 1);
    baseDate.setDate(baseDate.getDate() + diffToSaturday + (weekOffset * 7));

    const todayStr = (() => {
      const t = new Date();
      return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    })();

    const daysMap = new Map();

    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

      const dayName = THAI_DAYS_FULL[d.getDay()];
      const dayNum = d.getDate();
      const monthName = THAI_MONTHS_SHORT[d.getMonth()];
      const yearBE = (d.getFullYear() + 543).toString().substring(2);

      daysMap.set(dateKey, {
        dateKey,
        isToday: dateKey === todayStr,
        label: `${dayName} ${dayNum} ${monthName} ${yearBE}`,
        shortDate: `${dayNum} ${monthName} ${yearBE}`,
        dayName,
        dayOfWeek: d.getDay(),
        patients: []
      });
    }

    patients.forEach(p => {
      const parsedDate = parseApptDate(p);
      if (parsedDate) {
        const dateKey = `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}-${String(parsedDate.getDate()).padStart(2, '0')}`;
        if (daysMap.has(dateKey)) {
          daysMap.get(dateKey).patients.push(p);
        }
      }
    });

    return Array.from(daysMap.values());
  }, [patients, weekOffset]);

  // Badge Renderers
  const renderCallStatusBadge = (status) => {
    switch (status) {
      case 'โทรสำเร็จ':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> โทรสำเร็จ
          </span>
        );
      case 'ไม่รับสาย':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" /> ไม่รับสาย
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" /> {status || 'รอติดตาม'}
          </span>
        );
    }
  };

  const renderAttendanceBadge = (attendance) => {
    switch (attendance) {
      case 'มาตามนัด':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            มาตามนัด
          </span>
        );
      case 'ไม่มาตามนัด':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            ไม่มาตามนัด
          </span>
        );
      case 'เลื่อนนัด':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            เลื่อนนัด
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
            ยังไม่ระบุ
          </span>
        );
    }
  };

  const renderProcedureBadge = (procedure) => {
    switch (procedure) {
      case 'EPS ±RFA':
        return <span className="inline-flex items-center gap-1 text-amber-600 font-bold"><Zap className="w-3.5 h-3.5" /> {procedure}</span>;
      case 'CAG pre-op':
        return <span className="inline-flex items-center gap-1 text-blue-600 font-bold"><ClipboardList className="w-3.5 h-3.5" /> {procedure}</span>;
      case 'CAG±PCI':
        return <span className="inline-flex items-center gap-1 text-rose-600 font-bold"><Activity className="w-3.5 h-3.5" /> {procedure}</span>;
      case 'Stage PCI':
        return <span className="inline-flex items-center gap-1 text-purple-600 font-bold"><CircleDot className="w-3.5 h-3.5" /> {procedure}</span>;
      case 'PPM':
        return <span className="inline-flex items-center gap-1 text-emerald-600 font-bold"><BatteryCharging className="w-3.5 h-3.5" /> {procedure}</span>;
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
            <Stethoscope className="w-3.5 h-3.5 text-slate-500" /> {procedure || 'อื่นๆ'}
          </span>
        );
    }
  };

  // หากยังไม่ได้ Login ให้แสดงหน้าจอเข้าสู่ระบบก่อนใช้งาน
  if (!currentUser) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-100 via-blue-100/90 to-indigo-100 flex items-center justify-center p-4 font-sans antialiased text-slate-800">
        {/* แสงเรืองรองและลวดลายพื้นหลังโทนสีน้ำเงินสว่าง */}
        <div className="pointer-events-none absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-400/30 blur-3xl animate-pulse" />
        <div className="pointer-events-none absolute -bottom-28 -right-24 w-[30rem] h-[30rem] rounded-full bg-indigo-400/25 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[34rem] h-[34rem] rounded-full bg-sky-300/30 blur-3xl" />

        {/* ภาพกราฟิกพื้นหลัง: การโทรติดตามผู้ป่วยและการนัดหมาย (SVG Vector Illustration) */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-80"
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="bgCardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="blueAccentGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* เส้นคลื่นสัญญาณการติดต่อสื่อสารเชื่อมซ้าย-ขวา */}
          <path
            d="M-60 470 Q 320 260, 720 450 T 1500 410"
            stroke="#3b82f6"
            strokeOpacity="0.22"
            strokeWidth="3"
            strokeDasharray="10 10"
          />
          <path
            d="M-60 540 Q 380 710, 760 490 T 1500 560"
            stroke="#0284c7"
            strokeOpacity="0.18"
            strokeWidth="2.5"
            strokeDasharray="6 8"
          />

          {/* ฝั่งซ้าย: กราฟิกการโทรติดตามผู้ป่วย (โทรศัพท์ + คลื่นเสียง + การ์ดผู้ป่วย) */}
          <g transform="translate(85, 160)">
            {/* วงแหวนคลื่นสัญญาณโทรศัพท์ */}
            <circle cx="170" cy="210" r="195" stroke="#2563eb" strokeOpacity="0.12" strokeWidth="2" />
            <circle cx="170" cy="210" r="145" stroke="#2563eb" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="8 6" />
            <circle cx="170" cy="210" r="95" fill="url(#blueAccentGrad)" />

            {/* การ์ดประวัติการโทรติดตาม */}
            <rect x="20" y="30" width="230" height="92" rx="18" fill="url(#bgCardGrad)" stroke="#93c5fd" strokeWidth="1.5" />
            <circle cx="58" cy="64" r="18" fill="#dbeafe" />
            <path d="M51 64 L56 69 L66 58" stroke="#2563eb" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="88" y="50" width="125" height="10" rx="5" fill="#60a5fa" fillOpacity="0.45" />
            <rect x="88" y="68" width="90" height="8" rx="4" fill="#93c5fd" fillOpacity="0.5" />
            <rect x="42" y="94" width="76" height="14" rx="7" fill="#10b981" fillOpacity="0.22" />
            <rect x="126" y="94" width="95" height="14" rx="7" fill="#3b82f6" fillOpacity="0.18" />

            {/* ไอคอนหูโทรศัพท์ขนาดใหญ่ */}
            <g transform="translate(122, 162)">
              <rect x="0" y="0" width="96" height="96" rx="28" fill="#2563eb" fillOpacity="0.16" stroke="#3b82f6" strokeOpacity="0.35" strokeWidth="2" />
              <path
                d="M64 56.5C61.2 56.5 58.5 56 56 55.2C55.2 54.9 54.3 55.1 53.7 55.7L49.3 60.1C43.1 56.9 38.1 51.9 34.9 45.7L39.3 41.3C39.9 40.7 40.1 39.8 39.8 39C39 36.5 38.5 33.8 38.5 31C38.5 29.9 37.6 29 36.5 29H29C27.9 29 27 29.9 27 31C27 51.4 43.6 68 64 68C65.1 68 66 67.1 66 66V58.5C66 57.4 65.1 56.5 64 56.5Z"
                fill="#2563eb"
                fillOpacity="0.7"
              />
              {/* คลื่นเสียงโทรออก */}
              <path d="M54 28 C61 28, 67 34, 67 41" stroke="#2563eb" strokeOpacity="0.65" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M54 21 C65 21, 74 30, 74 41" stroke="#3b82f6" strokeOpacity="0.45" strokeWidth="2.8" strokeLinecap="round" />
            </g>

            {/* กล่องข้อความแจ้งเตือนยืนยันนัด */}
            <rect x="135" y="295" width="215" height="74" rx="16" fill="url(#bgCardGrad)" stroke="#93c5fd" strokeWidth="1.5" />
            <circle cx="168" cy="332" r="15" fill="#bfdbfe" />
            <path d="M168 324 V332 L173 335" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="194" y="319" width="130" height="9" rx="4.5" fill="#3b82f6" fillOpacity="0.4" />
            <rect x="194" y="335" width="95" height="8" rx="4" fill="#60a5fa" fillOpacity="0.45" />
          </g>

          {/* ฝั่งขวา: กราฟิกปฏิทินการนัดหมายผู้ป่วย & ชีพจรหัวใจ */}
          <g transform="translate(1015, 145)">
            {/* ปฏิทินนัดหมาย */}
            <rect x="45" y="40" width="280" height="250" rx="26" fill="url(#bgCardGrad)" stroke="#93c5fd" strokeWidth="2" />
            <path d="M45 66 C45 51.6 56.6 40 71 40 H299 C313.4 40 325 51.6 325 66 V98 H45 V66 Z" fill="#2563eb" fillOpacity="0.22" />
            {/* ห่วงปฏิทิน */}
            <rect x="108" y="24" width="14" height="32" rx="7" fill="#2563eb" fillOpacity="0.55" />
            <rect x="248" y="24" width="14" height="32" rx="7" fill="#2563eb" fillOpacity="0.55" />

            {/* ช่องวันที่ในปฏิทิน */}
            <rect x="75" y="122" width="46" height="36" rx="10" fill="#dbeafe" />
            <rect x="135" y="122" width="46" height="36" rx="10" fill="#dbeafe" />
            <rect x="195" y="122" width="46" height="36" rx="10" fill="#2563eb" fillOpacity="0.7" />
            <path d="M210 140 L216 146 L227 134" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="255" y="122" width="46" height="36" rx="10" fill="#dbeafe" />

            <rect x="75" y="172" width="46" height="36" rx="10" fill="#dbeafe" />
            <rect x="135" y="172" width="46" height="36" rx="10" fill="#38bdf8" fillOpacity="0.35" />
            <rect x="195" y="172" width="46" height="36" rx="10" fill="#dbeafe" />
            <rect x="255" y="172" width="46" height="36" rx="10" fill="#dbeafe" />

            {/* แถบเส้นคลื่น ECG หัวใจด้านล่างปฏิทิน */}
            <path
              d="M75 246 H135 L148 226 L162 266 L176 218 L190 256 L202 246 H295"
              stroke="#ef4444"
              strokeOpacity="0.55"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* การ์ดนัดหมายลอยด้านล่างขวา */}
            <g transform="translate(10, 325)">
              <rect x="0" y="0" width="250" height="84" rx="18" fill="url(#bgCardGrad)" stroke="#93c5fd" strokeWidth="1.5" />
              <circle cx="42" cy="42" r="20" fill="#fee2e2" />
              <path
                d="M42 51 C42 51 30 43.5 30 36.5 C30 33 32.8 30.5 36 30.5 C38.2 30.5 40.3 31.7 42 33.6 C43.7 31.7 45.8 30.5 48 30.5 C51.2 30.5 54 33 54 36.5 C54 43.5 42 51 42 51 Z"
                fill="#ef4444"
                fillOpacity="0.75"
              />
              <rect x="76" y="26" width="142" height="10" rx="5" fill="#1e40af" fillOpacity="0.35" />
              <rect x="76" y="46" width="104" height="9" rx="4.5" fill="#3b82f6" fillOpacity="0.4" />
            </g>
          </g>
        </svg>

        <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl shadow-[0_22px_55px_rgba(37,99,235,0.2)] border border-blue-200/80 ring-1 ring-white overflow-hidden transition-all">
          {/* แถบเส้นไล่สีน้ำเงินสว่างด้านบนสุด */}
          <div className="h-2 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />

          {/* Login Header โทนสีน้ำเงินสว่างสดใส */}
          <div className="bg-gradient-to-b from-blue-100/80 via-blue-50/50 to-white px-6 pt-6 pb-5 text-center border-b border-blue-100">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 border border-blue-300/80 text-[11px] font-bold shadow-2xs mb-3">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span>CATHETERIZATION LABORATORY · SURIN</span>
            </div>
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-white via-blue-50/40 to-red-50/70 border border-blue-200/90 flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-200/60">
              <HeartPulse className="w-9 h-9 text-red-600 fill-red-600/15 animate-pulse" />
            </div>
            <h1 className="text-2xl font-black tracking-wide bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent">
              CATH LAB SURIN
            </h1>
            <p className="text-xs text-blue-900/70 font-semibold mt-1">
              ระบบติดตามผู้ป่วยและบันทึกการนัดหมาย
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4 text-xs bg-white/95">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-700 font-bold flex items-center gap-2 shadow-2xs">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">ชื่อผู้ใช้งาน (Username)</label>
              <div className="relative group">
                <User className="w-4 h-4 text-blue-500 group-focus-within:text-blue-700 absolute left-3.5 top-3 transition-colors" />
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="กรอกชื่อผู้ใช้งาน"
                  value={loginInput.username}
                  onChange={e => {
                    setLoginInput({ ...loginInput, username: e.target.value });
                    if (loginError) setLoginError('');
                  }}
                  className="w-full bg-blue-50/40 border border-blue-200/80 rounded-xl pl-10 pr-3.5 py-2.5 text-slate-800 font-semibold placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">รหัสผ่าน (Password)</label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-blue-500 group-focus-within:text-blue-700 absolute left-3.5 top-3 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="กรอกรหัสผ่าน"
                  value={loginInput.password}
                  onChange={e => {
                    setLoginInput({ ...loginInput, password: e.target.value });
                    if (loginError) setLoginError('');
                  }}
                  className="w-full bg-blue-50/40 border border-blue-200/80 rounded-xl pl-10 pr-10 py-2.5 text-slate-800 font-semibold placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-blue-600 absolute right-3 top-2.5 p-0.5 transition-colors"
                  title={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 hover:from-blue-700 hover:via-blue-600 hover:to-sky-600 text-white font-extrabold text-xs shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <Lock className="w-4 h-4" /> เข้าสู่ระบบ
            </button>

            <div className="pt-3 text-[11px] text-slate-600 bg-gradient-to-br from-blue-50 via-sky-50/70 to-white border border-blue-200/80 p-3.5 rounded-2xl space-y-1.5 shadow-2xs">
              <div className="font-bold text-blue-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>บัญชีตัวอย่างสำหรับทดสอบเข้าใช้งาน:</span>
              </div>
              <div>เจ้าหน้าที่: <code className="bg-white px-1.5 py-0.5 rounded-md border border-blue-200 text-blue-700 font-bold">cathlab</code> / รหัสผ่าน: <code className="bg-white px-1.5 py-0.5 rounded-md border border-blue-200 text-blue-700 font-bold">1234</code></div>
              <div>ผู้ดูแลระบบ: <code className="bg-white px-1.5 py-0.5 rounded-md border border-blue-200 text-blue-700 font-bold">admin</code> / รหัสผ่าน: <code className="bg-white px-1.5 py-0.5 rounded-md border border-blue-200 text-blue-700 font-bold">admin</code></div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-800 font-sans antialiased pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold ${
            toast.type === 'error' 
              ? 'bg-rose-900 text-white border-rose-700' 
              : 'bg-slate-900 text-white border-slate-700'
          }`}>
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <header className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white shadow-lg border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-rose-950/90 border border-rose-500/40 shadow-inner">
                <HeartPulse className="w-6 h-6 text-rose-500 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-black tracking-wider bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                    CATH LAB SURIN
                  </h1>
                  {isLiveConnection && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> LIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-cyan-300/90 font-medium">ระบบติดตามผู้ป่วยและบันทึกการนัดหมาย</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700/80 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" /> ภาพรวม
            </button>
            <button
              onClick={() => setActiveTab('calls')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'calls' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" /> บันทึกการโทร
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white">
                {filteredPatients.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('weekly')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'weekly' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> ตารางนัดประจำสัปดาห์
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              title="ตั้งค่า Sync"
              className={`flex items-center justify-center p-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'settings' 
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              title={`ออกจากระบบ (${currentUser.displayName})`}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap text-rose-300 hover:text-white hover:bg-rose-600/80 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" /> ออก
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Month Selector Bar (แสดงในหน้า Dashboard และ Calls) */}
        {(activeTab === 'dashboard' || activeTab === 'calls') && (
          <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 text-blue-600" /> รอบเดือนข้อมูล:
              </span>
              <input
                type="month"
                value={selectedMonth === 'ALL' ? '' : selectedMonth}
                onChange={e => setSelectedMonth(e.target.value || 'ALL')}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
              <button
                onClick={() => setSelectedMonth('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedMonth === 'ALL' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                แสดงทุกเดือน ({patients.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const nowStr = new Date().toISOString().substring(0, 7);
                  setSelectedMonth(nowStr);
                  setFilterDoctor('ALL');
                  setFilterStatus('ALL');
                  setSearchTerm('');
                  showToast('รีเซ็ตตัวกรองกลับสู่เดือนปัจจุบันเรียบร้อย', 'success');
                }}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all shadow-2xs"
                title="เริ่มรอบเดือนใหม่ ข้อมูลใน Sheet ยังคงอยู่ครบ"
              >
                <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ตหน้าจอเริ่มเดือนใหม่
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 1: DASHBOARD (ภาพรวม)
           ===================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* KPI Summary Banner - 6 Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
                  <span className="font-bold text-slate-600">นัดหมายทั้งหมด</span>
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">{metrics.total}</div>
                <span className="text-[10px] font-medium text-slate-400">เคสที่บันทึกแล้ว</span>
              </div>

              <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 backdrop-blur-md rounded-2xl p-4 border border-emerald-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-emerald-700 text-xs mb-1">
                  <span className="font-bold">โทรติดตามสำเร็จ</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-700">{metrics.success}</div>
                <span className="inline-block mt-0.5 text-[10px] text-emerald-800 font-bold px-1.5 py-0.5 bg-emerald-100 rounded-md border border-emerald-200">
                  {metrics.successRate}% Success
                </span>
              </div>

              <div className="bg-gradient-to-br from-rose-500/10 to-pink-500/5 backdrop-blur-md rounded-2xl p-4 border border-rose-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-rose-700 text-xs mb-1">
                  <span className="font-bold">ไม่รับสาย</span>
                  <XCircle className="w-4 h-4 text-rose-600" />
                </div>
                <div className="text-2xl font-black text-rose-700">{metrics.noAnswer}</div>
                <span className="text-[10px] font-medium text-rose-600/90">รอดำเนินการติดต่อซ้ำ</span>
              </div>

              <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 backdrop-blur-md rounded-2xl p-4 border border-amber-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-amber-700 text-xs mb-1">
                  <span className="font-bold">รอติดตาม</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black text-amber-700">{metrics.pending}</div>
                <span className="text-[10px] font-medium text-amber-600/90">รอสายโทรตามนัด</span>
              </div>

              <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/5 backdrop-blur-md rounded-2xl p-4 border border-cyan-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-cyan-800 text-xs mb-1">
                  <span className="font-bold">ได้มาตามนัด</span>
                  <UserCheck className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="text-2xl font-black text-cyan-700">{metrics.attended}</div>
                <span className="inline-block mt-0.5 text-[10px] text-cyan-800 font-bold px-1.5 py-0.5 bg-cyan-100 rounded-md border border-cyan-200">
                  {metrics.showUpRate}% Show-up
                </span>
              </div>

              <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 backdrop-blur-md rounded-2xl p-4 border border-purple-200/90 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-purple-700 text-xs mb-1">
                  <span className="font-bold">เลื่อน/ไม่มา</span>
                  <CalendarX className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-black text-purple-700">{metrics.absent + metrics.postponed}</div>
                <span className="text-[10px] font-bold text-purple-700">เลื่อน {metrics.postponed} | ขาด {metrics.absent}</span>
              </div>
            </div>

            {/* Header Action Box */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-sm">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight">สรุปภาพรวมการโทรติดตามผู้ป่วย CATH LAB SURIN</h2>
                <p className="text-xs text-slate-500">ข้อมูลสถิติ สัดส่วนหัตถการ และสถานะการมาตามนัดล่าสุด</p>
              </div>
              <button
                onClick={openAddModal}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-4 h-4" /> เพิ่มผู้ป่วยใหม่
              </button>
            </div>

            {/* Horizontal Bar Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Breakdown by Procedure */}
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-cyan-600" /> สรุปจำแนกตามประเภทหัตถการ
                </h3>
                {Object.keys(metrics.procCounts).length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">ไม่มีข้อมูลหัตถการในรอบเดือนที่เลือก</div>
                ) : (
                  <div className="space-y-3.5">
                    {Object.entries(metrics.procCounts)
                      .sort((a, b) => b[1] - a[1])
                      .map(([proc, count]) => {
                        const percent = metrics.total > 0 ? ((count / metrics.total) * 100).toFixed(0) : 0;
                        return (
                          <div key={proc} className="space-y-1.5">
                            <div className="flex justify-between text-xs text-slate-700">
                              <span className="font-bold text-slate-800">{proc}</span>
                              <span className="font-semibold text-slate-500">{count} เคส ({percent}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70 p-0.5">
                              <div 
                                className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-700"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Breakdown by Doctor */}
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" /> สรุปจำแนกตามแพทย์เจ้าของไข้
                </h3>
                {Object.keys(metrics.docCounts).length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">ไม่มีข้อมูลแพทย์ในรอบเดือนที่เลือก</div>
                ) : (
                  <div className="space-y-3.5">
                    {Object.entries(metrics.docCounts)
                      .sort((a, b) => b[1] - a[1])
                      .map(([doc, count]) => {
                        const percent = metrics.total > 0 ? ((count / metrics.total) * 100).toFixed(0) : 0;
                        return (
                          <div key={doc} className="space-y-1.5">
                            <div className="flex justify-between text-xs text-slate-700">
                              <span className="font-bold text-emerald-900">{doc}</span>
                              <span className="font-semibold text-slate-500">{count} เคส ({percent}%)</span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70 p-0.5">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-700"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: CALLS LOG TABLE (บันทึกการโทร)
           ===================================================================== */}
        {activeTab === 'calls' && (
          <div className="space-y-4">
            {/* Filter and Search Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap gap-3 justify-between items-center">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="ค้นหา ชื่อ, HN, เบอร์โทร, Diagnosis..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <select
                  value={filterDoctor}
                  onChange={e => setFilterDoctor(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="ALL">แพทย์ทั้งหมด</option>
                  {DOCTOR_LIST.map(doc => (
                    <option key={doc} value={doc}>{doc}</option>
                  ))}
                </select>

                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="ALL">สถานะทั้งหมด</option>
                  <optgroup label="สถานะการโทร">
                    <option value="รอติดตาม">รอติดตาม</option>
                    <option value="โทรสำเร็จ">โทรสำเร็จ</option>
                    <option value="ไม่รับสาย">ไม่รับสาย</option>
                  </optgroup>
                  <optgroup label="สถานะการมาตามนัด">
                    <option value="มาตามนัด">มาตามนัด</option>
                    <option value="ไม่มาตามนัด">ไม่มาตามนัด</option>
                    <option value="เลื่อนนัด">เลื่อนนัด</option>
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Patient Call Log Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-3 font-bold text-center w-12">#</th>
                      <th className="py-3 px-3 font-bold whitespace-nowrap">วันที่นัด</th>
                      <th className="py-3 px-3 font-bold">HN / ชื่อ-สกุล / สิทธิ์</th>
                      <th className="py-3 px-3 font-bold">Diagnosis & คำแนะนำงดยา</th>
                      <th className="py-3 px-3 font-bold">หัตถการ</th>
                      <th className="py-3 px-3 font-bold">แพทย์</th>
                      <th className="py-3 px-3 font-bold">เบอร์โทร</th>
                      <th className="py-3 px-3 font-bold">สถานะการโทร / ผู้รับสาย</th>
                      <th className="py-3 px-3 font-bold">การมาตามนัด</th>
                      <th className="py-3 px-3 font-bold">หมายเหตุ</th>
                      <th className="py-3 px-3 font-bold text-center sticky right-0 bg-slate-900">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-xs">
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan="11" className="py-12 text-center text-slate-400">
                          <div className="flex flex-col items-center gap-2">
                            <Search className="w-8 h-8 text-slate-300" />
                            <p className="font-semibold text-slate-500">ไม่พบข้อมูลผู้ป่วยตามเงื่อนไขที่เลือก</p>
                            <button
                              onClick={() => {
                                setSelectedMonth('ALL');
                                setFilterDoctor('ALL');
                                setFilterStatus('ALL');
                                setSearchTerm('');
                              }}
                              className="text-blue-600 hover:underline font-bold text-xs"
                            >
                              ล้างตัวกรองทั้งหมด
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((p, idx) => (
                        <tr key={p.id} className="hover:bg-blue-50/40 transition-colors group">
                          <td className="py-3 px-3 text-center font-bold text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200/80">
                              {p.formattedApptDate || formatThaiShortDate(p.apptDate)}
                            </span>
                          </td>
                          <td className="py-3 px-3 min-w-[170px]">
                            <div className="font-extrabold text-slate-900 text-xs">{p.name}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 px-1.5 rounded">
                                HN: {p.hn}
                              </span>
                              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 rounded">
                                {p.rights}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 min-w-[150px]">
                            <div className="font-bold text-slate-800">{p.caseDiagnosis || '-'}</div>
                            {p.medInstruction && (
                              <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                                <AlertCircle className="w-3 h-3 shrink-0" /> {p.medInstruction}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {renderProcedureBadge(p.procedure)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-semibold text-slate-700">
                            {p.doctor}
                          </td>
                          <td className="py-3 px-3 min-w-[130px]">
                            <div className="font-mono font-semibold text-slate-800">{p.phone || '-'}</div>
                          </td>
                          <td className="py-3 px-3 min-w-[165px]">
                            <div>{renderCallStatusBadge(p.status)}</div>
                            {(p.callDate || p.receiver || p.staff) && (
                              <div className="mt-1 text-[10px] text-slate-500 leading-tight">
                                {p.callDate && <span>โทร {p.callDate} {p.callTime}</span>}
                                {p.receiver && <div>ผู้รับ: <strong className="text-slate-700">{p.receiver}</strong></div>}
                                {p.staff && <div>ผู้โทร: <span className="text-slate-600">{p.staff}</span></div>}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {renderAttendanceBadge(p.attendance)}
                          </td>
                          <td className="py-3 px-3 min-w-[140px] max-w-[200px]">
                            <p className="text-[11px] text-slate-600 line-clamp-2" title={p.note}>
                              {p.note || '-'}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap sticky right-0 bg-white group-hover:bg-blue-50/95 transition-colors border-l border-slate-100">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenLogModal(p)}
                                title="บันทึกการโทร / แก้ไขข้อมูล"
                                className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-all"
                              >
                                <PhoneCall className="w-3 h-3" /> บันทึก
                              </button>
                              <button
                                onClick={() => handleOpenDeleteModal(p)}
                                title="ลบรายการ"
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 3: WEEKLY BOARD (ตารางนัดประจำสัปดาห์)
           ===================================================================== */}
        {activeTab === 'weekly' && (
          <div className="space-y-4">
            {/* Weekly Header & Navigation */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-blue-600" /> ตารางนัดหมายผู้ป่วยประจำสัปดาห์ (7 วัน)
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setWeekOffset(w => w - 1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" /> สัปดาห์ก่อนหน้า
                </button>
                <button
                  onClick={() => setWeekOffset(0)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    weekOffset === 0 
                      ? 'bg-blue-600 text-white shadow-xs' 
                      : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  สัปดาห์ปัจจุบัน
                </button>
                <button
                  onClick={() => setWeekOffset(w => w + 1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-all"
                >
                  สัปดาห์ถัดไป <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 7-Day Kanban / Grid Board */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {weeklyBoardData.map(dayCol => (
                <div 
                  key={dayCol.dateKey} 
                  className={`rounded-2xl border flex flex-col min-h-[340px] transition-all ${
                    dayCol.isToday 
                      ? 'bg-blue-50/60 border-blue-400 shadow-md ring-2 ring-blue-500/20' 
                      : 'bg-white/95 border-slate-200/90 shadow-xs'
                  }`}
                >
                  {/* Column Header */}
                  <div className={`p-3 rounded-t-2xl border-b ${
                    dayCol.isToday 
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-blue-500' 
                      : 'bg-slate-900 text-white border-slate-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold">{dayCol.dayName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        dayCol.isToday ? 'bg-white text-blue-700' : 'bg-slate-700 text-cyan-300'
                      }`}>
                        {dayCol.patients.length} เคส
                      </span>
                    </div>
                    <div className="text-[11px] opacity-90 font-medium mt-0.5 flex items-center justify-between">
                      <span>{dayCol.shortDate}</span>
                      {dayCol.isToday && <span className="text-[9px] uppercase tracking-wider bg-white/20 px-1.5 rounded">วันนี้</span>}
                    </div>
                  </div>

                  {/* Column Cards */}
                  <div className="p-2.5 space-y-2.5 flex-1">
                    {dayCol.patients.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-8 opacity-50">
                        <CalendarIcon className="w-6 h-6 text-slate-300 mb-1" />
                        <span className="text-[11px] text-slate-400 font-medium">ไม่มีนัดหมาย</span>
                      </div>
                    ) : (
                      dayCol.patients.map(p => (
                        <div 
                          key={p.id} 
                          className="bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                              HN: {p.hn}
                            </span>
                          </div>

                          <div>
                            <div className="font-extrabold text-xs text-slate-900 leading-snug">{p.name}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{p.caseDiagnosis || 'ไม่ระบุ Diagnosis'}</div>
                          </div>

                          <div>{renderProcedureBadge(p.procedure)}</div>

                          <div className="text-[10px] text-slate-600 font-medium pt-1 border-t border-slate-100">
                            <div className="truncate" title={p.doctor}>แพทย์: {p.doctor}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: SETTINGS & SYNC (ตั้งค่าการเชื่อมต่อ Google Apps Script)
           ===================================================================== */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Link2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">ตั้งค่าการเชื่อมต่อ Google Sheets (Apps Script)</h2>
                  <p className="text-xs text-slate-500">ซิงค์ข้อมูลผู้ป่วยและบันทึกการโทรแบบ Real-time กับฐานข้อมูล Google Sheet ของหน่วยงาน</p>
                </div>
              </div>

              {/* URL Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Google Apps Script Web App URL
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    value={scriptUrl}
                    onChange={e => setScriptUrl(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                  <button
                    onClick={handleSaveScriptUrl}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Check className="w-4 h-4" /> บันทึก URL
                  </button>
                </div>
              </div>

              {/* Live Sync Toggle & Manual Fetch */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isLiveConnection}
                    onClick={() => {
                      if (!scriptUrl && !isLiveConnection) {
                        setConnectionStatus({ success: false, message: 'กรุณาระบุและบันทึก URL ก่อนเปิดใช้งาน Live Sync' });
                        return;
                      }
                      setIsLiveConnection(!isLiveConnection);
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isLiveConnection ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                        isLiveConnection ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <div>
                    <div className="text-xs font-extrabold text-slate-800">
                      เปิดใช้งาน Live Connection (ซิงค์อัตโนมัติ)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {isLiveConnection 
                        ? 'กำลังเชื่อมต่อกับ Google Sheet (ข้อมูลจะถูกส่งไปยัง Sheet ทันทีเมื่อบันทึก)' 
                        : 'โหมดใช้งานออฟไลน์ / ข้อมูลจำลองในเครื่อง (Local Mode)'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={fetchLiveData}
                  disabled={isLoading || !scriptUrl}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  {isLoading ? 'กำลังดึงข้อมูล...' : 'ดึงข้อมูลล่าสุด (Fetch)'}
                </button>
              </div>

              {/* Status Feedback */}
              {connectionStatus && (
                <div className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  connectionStatus.success 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}>
                  {connectionStatus.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{connectionStatus.message}</span>
                </div>
              )}

              {/* Connection Instructions */}
              <div className="bg-blue-50/60 rounded-xl p-4 border border-blue-100 space-y-2">
                <h3 className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600" /> คำแนะนำการติดตั้งและเชื่อมต่อ Google Apps Script
                </h3>
                <ol className="list-decimal list-inside text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                  <li>เปิดไฟล์ Google Sheet ที่ใช้เก็บข้อมูลผู้ป่วย <strong>CATH LAB SURIN</strong></li>
                  <li>ไปที่เมนู <strong>ส่วนขยาย (Extensions) → Apps Script</strong></li>
                  <li>วางโค้ด Web App API ที่รองรับเมธอด <code className="bg-white px-1 py-0.5 rounded border text-blue-800">doGet</code> และ <code className="bg-white px-1 py-0.5 rounded border text-blue-800">doPost</code> (action: <code className="bg-white px-1 rounded">addRecord</code>, <code className="bg-white px-1 rounded">updateCallLog</code>, <code className="bg-white px-1 rounded">deleteRecord</code>)</li>
                  <li>กดปุ่ม <strong>ทำให้ใช้งานได้ (Deploy) → การทำให้ใช้งานได้รายการใหม่ (New deployment)</strong> เลือกประเภทเป็น <strong>เว็บแอป (Web app)</strong></li>
                  <li>ตั้งค่า <em>ผู้ที่มีสิทธิ์เข้าถึง (Who has access)</em> เป็น <strong>ทุกคน (Anyone)</strong> แล้วคัดลอก URL มาวางในช่องด้านบน</li>
                </ol>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* =====================================================================
          MODAL 1: ADD PATIENT MODAL (เพิ่มผู้ป่วยใหม่)
         ===================================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-extrabold">เพิ่มรายชื่อผู้ป่วยนัดหมายใหม่</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-300 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">วันที่นัดหมาย <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={newPatient.apptDate}
                    onChange={e => setNewPatient({ ...newPatient, apptDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">HN <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น 000123456"
                    value={newPatient.hn}
                    onChange={e => setNewPatient({ ...newPatient, hn: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">สิทธิ์การรักษา</label>
                  <select
                    value={newPatient.rights}
                    onChange={e => setNewPatient({ ...newPatient, rights: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {RIGHTS_LIST.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ชื่อ - นามสกุลผู้ป่วย <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น นายสมชาย ใจดี"
                    value={newPatient.name}
                    onChange={e => setNewPatient({ ...newPatient, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เบอร์โทรศัพท์ติดต่อ <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น 089-1234567, 081-9876543"
                    value={newPatient.phone}
                    onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">การวินิจฉัย (Diagnosis)</label>
                  <input
                    type="text"
                    placeholder="เช่น TVD, SVT, Severe AS, NSTEMI"
                    value={newPatient.caseDiagnosis}
                    onChange={e => setNewPatient({ ...newPatient, caseDiagnosis: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-rose-700 mb-1">คำแนะนำการงดยา (Med Instruction)</label>
                  <input
                    type="text"
                    placeholder="เช่น งด Warfarin 5 วันก่อนทำ"
                    value={newPatient.medInstruction}
                    onChange={e => setNewPatient({ ...newPatient, medInstruction: e.target.value })}
                    className="w-full bg-rose-50/50 border border-rose-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">หัตถการ (Procedure)</label>
                  <select
                    value={newPatient.procedureSelect}
                    onChange={e => setNewPatient({ ...newPatient, procedureSelect: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {PROCEDURE_LIST.map(proc => (
                      <option key={proc} value={proc}>{proc}</option>
                    ))}
                    <option value="อื่นๆ">อื่นๆ (ระบุเอง)</option>
                  </select>
                  {newPatient.procedureSelect === 'อื่นๆ' && (
                    <input
                      type="text"
                      required
                      placeholder="ระบุชื่อหัตถการ..."
                      value={newPatient.customProcedure}
                      onChange={e => setNewPatient({ ...newPatient, customProcedure: e.target.value })}
                      className="mt-2 w-full bg-white border border-blue-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">แพทย์เจ้าของไข้</label>
                  <select
                    value={newPatient.doctorSelect}
                    onChange={e => setNewPatient({ ...newPatient, doctorSelect: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {DOCTOR_LIST.map(doc => (
                      <option key={doc} value={doc}>{doc}</option>
                    ))}
                    <option value="อื่นๆ">อื่นๆ (ระบุเอง)</option>
                  </select>
                  {newPatient.doctorSelect === 'อื่นๆ' && (
                    <input
                      type="text"
                      required
                      placeholder="ระบุชื่อแพทย์..."
                      value={newPatient.customDoctor}
                      onChange={e => setNewPatient({ ...newPatient, customDoctor: e.target.value })}
                      className="mt-2 w-full bg-white border border-blue-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">หมายเหตุเพิ่มเติม</label>
                <textarea
                  rows="2"
                  placeholder="รายละเอียดเพิ่มเติม..."
                  value={newPatient.note}
                  onChange={e => setNewPatient({ ...newPatient, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold shadow-md transition-all"
                >
                  {isLoading ? 'กำลังบันทึก...' : 'บันทึกผู้ป่วยใหม่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: LOG CALL MODAL (บันทึกการโทรและอัปเดตสถานะ)
         ===================================================================== */}
      {isLogModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
            <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-extrabold">บันทึกผลการโทรติดตาม & อัปเดตสถานะนัด</h3>
                </div>
                <p className="text-[11px] text-cyan-200 mt-0.5">
                  ผู้ป่วย: <strong>{selectedPatient.name}</strong> (HN: {selectedPatient.hn}) | นัดวันที่ {selectedPatient.formattedApptDate || formatThaiShortDate(selectedPatient.apptDate)}
                </p>
              </div>
              <button onClick={() => setIsLogModalOpen(false)} className="text-slate-300 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLogSubmit} className="p-5 space-y-4 text-xs">
              {/* ข้อมูลติดต่อ */}
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-slate-700">เบอร์โทรติดต่อ:</span>
                  <span className="font-mono font-extrabold text-sm text-blue-800">{selectedPatient.phone || '-'}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-600 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                  สิทธิ์: {selectedPatient.rights}
                </span>
              </div>

              {/* สถานะการโทร & การมาตามนัด */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ผลการโทรติดตาม <span className="text-rose-500">*</span></label>
                  <select
                    value={logData.status}
                    onChange={e => setLogData({ ...logData, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    <option value="โทรสำเร็จ">โทรสำเร็จ</option>
                    <option value="ไม่รับสาย">ไม่รับสาย</option>
                    <option value="รอติดตาม">รอติดตาม</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">สถานะการมาตามนัด (Attendance)</label>
                  <select
                    value={logData.attendance}
                    onChange={e => setLogData({ ...logData, attendance: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ยังไม่ระบุ">ยังไม่ระบุ</option>
                    <option value="มาตามนัด">มาตามนัด</option>
                    <option value="ไม่มาตามนัด">ไม่มาตามนัด</option>
                    <option value="เลื่อนนัด">เลื่อนนัด</option>
                  </select>
                </div>
              </div>

              {/* รายละเอียดการโทร */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">วันที่โทร</label>
                  <input
                    type="date"
                    value={logData.callDate}
                    onChange={e => setLogData({ ...logData, callDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เวลาที่โทร</label>
                  <input
                    type="time"
                    value={logData.callTime}
                    onChange={e => setLogData({ ...logData, callTime: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ผู้รับสาย</label>
                  <input
                    type="text"
                    placeholder="เช่น ผู้ป่วย, บุตรสาว"
                    value={logData.receiver}
                    onChange={e => setLogData({ ...logData, receiver: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เจ้าหน้าที่ผู้โทร</label>
                  <input
                    type="text"
                    placeholder="เช่น คุณภัทรลภา"
                    value={logData.staff}
                    onChange={e => setLogData({ ...logData, staff: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* ข้อมูลทางคลินิก (แก้ไขได้) */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">ข้อมูลหัตถการและคำแนะนำทางคลินิก</div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Diagnosis</label>
                    <input
                      type="text"
                      value={logData.caseDiagnosis}
                      onChange={e => setLogData({ ...logData, caseDiagnosis: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-rose-700 mb-1">คำแนะนำการงดยา</label>
                    <input
                      type="text"
                      placeholder="เช่น งด Warfarin ..."
                      value={logData.medInstruction}
                      onChange={e => setLogData({ ...logData, medInstruction: e.target.value })}
                      className="w-full bg-rose-50/50 border border-rose-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">หัตถการ</label>
                    <select
                      value={logData.procedureSelect}
                      onChange={e => setLogData({ ...logData, procedureSelect: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      {PROCEDURE_LIST.map(proc => (
                        <option key={proc} value={proc}>{proc}</option>
                      ))}
                      <option value="อื่นๆ">อื่นๆ (ระบุเอง)</option>
                    </select>
                    {logData.procedureSelect === 'อื่นๆ' && (
                      <input
                        type="text"
                        required
                        placeholder="ระบุชื่อหัตถการ..."
                        value={logData.customProcedure}
                        onChange={e => setLogData({ ...logData, customProcedure: e.target.value })}
                        className="mt-2 w-full bg-white border border-blue-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">แพทย์เจ้าของไข้</label>
                    <select
                      value={logData.doctorSelect}
                      onChange={e => setLogData({ ...logData, doctorSelect: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      {DOCTOR_LIST.map(doc => (
                        <option key={doc} value={doc}>{doc}</option>
                      ))}
                      <option value="อื่นๆ">อื่นๆ (ระบุเอง)</option>
                    </select>
                    {logData.doctorSelect === 'อื่นๆ' && (
                      <input
                        type="text"
                        required
                        placeholder="ระบุชื่อแพทย์..."
                        value={logData.customDoctor}
                        onChange={e => setLogData({ ...logData, customDoctor: e.target.value })}
                        className="mt-2 w-full bg-white border border-blue-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">หมายเหตุการติดตาม</label>
                <textarea
                  rows="2"
                  placeholder="บันทึกผลการพูดคุย เหตุผลการเลื่อนนัด หรือข้อมูลการ Admit..."
                  value={logData.note}
                  onChange={e => setLogData({ ...logData, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold shadow-md transition-all"
                >
                  {isLoading ? 'กำลังบันทึก...' : 'บันทึกผลการติดตาม'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: DELETE CONFIRMATION MODAL (ยืนยันการลบข้อมูล)
         ===================================================================== */}
      {isDeleteModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-5 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">ยืนยันการลบข้อมูลผู้ป่วย?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                คุณต้องการลบข้อมูลนัดหมายของ <strong>{selectedPatient.name}</strong> (HN: {selectedPatient.hn}) วันที่นัด {selectedPatient.formattedApptDate || formatThaiShortDate(selectedPatient.apptDate)} ใช่หรือไม่?
              </p>
              <div className="flex items-center justify-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  disabled={isLoading}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all"
                >
                  {isLoading ? 'กำลังลบ...' : 'ยืนยันลบข้อมูล'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}