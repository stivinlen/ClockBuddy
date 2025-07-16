import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Settings, LogIn, LogOut, User } from "lucide-react";
import { Link } from "wouter";

interface Employee {
  id: number;
  name: string;
  employeeId: string;
  department: string;
  position?: string;
}

interface AttendanceRecord {
  id: number;
  employeeId: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  workHours?: number;
}

export default function MobilePage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch employees
  const { data: employees = [], isLoading: loadingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  // Fetch selected employee
  const { data: selectedEmployee } = useQuery<Employee>({
    queryKey: ["/api/employees/by-employee-id", selectedEmployeeId],
    enabled: !!selectedEmployeeId,
  });

  // Fetch today's attendance record
  const { data: todayRecord } = useQuery<AttendanceRecord>({
    queryKey: ["/api/attendance/today", selectedEmployee?.id],
    enabled: !!selectedEmployee?.id,
  });

  const clockInMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/attendance/clock-in", { employeeId: selectedEmployee?.id }),
    onSuccess: () => {
      toast({
        title: "上班打卡成功！",
        description: "祝您工作愉快",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/today"] });
    },
    onError: (error: any) => {
      toast({
        title: "打卡失败",
        description: error.message || "请重试",
        variant: "destructive",
      });
    },
  });

  const clockOutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/attendance/clock-out", { employeeId: selectedEmployee?.id }),
    onSuccess: () => {
      toast({
        title: "下班打卡成功！",
        description: "辛苦了，注意休息",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/today"] });
    },
    onError: (error: any) => {
      toast({
        title: "打卡失败",
        description: error.message || "请重试",
        variant: "destructive",
      });
    },
  });

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  const getStatusColor = () => {
    if (todayRecord?.clockIn && !todayRecord?.clockOut) return "bg-green-500";
    if (todayRecord?.clockIn && todayRecord?.clockOut) return "bg-blue-500";
    return "bg-red-500";
  };

  const getStatusText = () => {
    if (todayRecord?.clockIn && !todayRecord?.clockOut) return "已打卡";
    if (todayRecord?.clockIn && todayRecord?.clockOut) return "已下班";
    return "未打卡";
  };

  const getLastAction = () => {
    if (todayRecord?.clockOut) {
      return `下班打卡: ${new Date(todayRecord.clockOut).toLocaleTimeString('zh-CN', { hour12: false })}`;
    }
    if (todayRecord?.clockIn) {
      return `上班打卡: ${new Date(todayRecord.clockIn).toLocaleTimeString('zh-CN', { hour12: false })}`;
    }
    return "今日未打卡";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* iOS Style Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200/50 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
              <Clock className="text-white" size={16} />
            </div>
            <h1 className="text-xl font-semibold text-slate-900">打卡助手</h1>
          </div>
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="rounded-full">
              <Settings className="text-slate-600" size={20} />
            </Button>
          </Link>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto">
        {/* Employee Selection */}
        {!selectedEmployeeId && (
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-6 text-center">选择员工身份</h2>
            {loadingEmployees ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600">加载中...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {employees.map((employee) => (
                  <button
                    key={employee.id}
                    className="w-full bg-white/80 hover:bg-white/90 rounded-xl p-4 transition-all duration-200 shadow-sm border border-slate-200/50 text-left flex items-center space-x-3 active:scale-95"
                    onClick={() => setSelectedEmployeeId(employee.employeeId)}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <span className="text-white font-semibold">{employee.name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{employee.name}</div>
                      <div className="text-sm text-slate-500">{employee.department} · {employee.employeeId}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Employee Info Card */}
        {selectedEmployee && (
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white text-xl font-bold">
                    {selectedEmployee.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{selectedEmployee.name}</h2>
                  <p className="text-slate-600">{selectedEmployee.department}</p>
                  <p className="text-sm text-slate-500">编号: {selectedEmployee.employeeId}</p>
                </div>
              </div>
              <button
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium text-slate-700 transition-colors"
                onClick={() => setSelectedEmployeeId("")}
              >
                切换
              </button>
            </div>
          </div>
        )}

        {selectedEmployee && (
          <>
            {/* Current Time Display */}
            <div className="text-center mb-8">
              <div className="text-5xl font-light text-slate-900 mb-2 tracking-tight">
                {formatTime(currentTime)}
              </div>
              <div className="text-lg text-slate-600 font-medium">
                {formatDate(currentTime)}
              </div>
            </div>

            {/* Status Card */}
            <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-500 mb-1">今日状态</div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
                    <span className="font-medium text-slate-900">{getStatusText()}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500 mb-1">最近动作</div>
                  <div className="text-sm font-medium text-slate-700">{getLastAction()}</div>
                </div>
              </div>
            </div>

            {/* Large Circle Clock Buttons */}
            <div className="flex flex-col items-center space-y-8 mb-8">
              {/* Clock In Button */}
              <button
                className={`w-48 h-48 rounded-full shadow-2xl transition-all duration-300 transform active:scale-90 ${
                  todayRecord?.clockIn
                    ? 'bg-gray-300 cursor-not-allowed shadow-gray-200'
                    : 'bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 hover:from-green-500 hover:via-green-600 hover:to-emerald-700 shadow-green-300 hover:shadow-green-400'
                } ${clockInMutation.isPending ? 'animate-pulse' : ''}`}
                onClick={() => clockInMutation.mutate()}
                disabled={clockInMutation.isPending || !!todayRecord?.clockIn}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  {clockInMutation.isPending ? (
                    <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <LogIn className={todayRecord?.clockIn ? 'text-gray-600' : 'text-white'} size={48} />
                  )}
                  <span className={`text-xl font-bold ${todayRecord?.clockIn ? 'text-gray-600' : 'text-white'}`}>
                    {clockInMutation.isPending ? '打卡中' : todayRecord?.clockIn ? '已打卡' : '上班打卡'}
                  </span>
                </div>
              </button>

              {/* Clock Out Button */}
              <button
                className={`w-48 h-48 rounded-full shadow-2xl transition-all duration-300 transform active:scale-90 ${
                  !todayRecord?.clockIn || todayRecord?.clockOut
                    ? 'bg-gray-300 cursor-not-allowed shadow-gray-200'
                    : 'bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 hover:from-orange-500 hover:via-orange-600 hover:to-red-700 shadow-orange-300 hover:shadow-orange-400'
                } ${clockOutMutation.isPending ? 'animate-pulse' : ''}`}
                onClick={() => clockOutMutation.mutate()}
                disabled={clockOutMutation.isPending || !todayRecord?.clockIn || todayRecord?.clockOut}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  {clockOutMutation.isPending ? (
                    <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <LogOut className={(!todayRecord?.clockIn || todayRecord?.clockOut) ? 'text-gray-600' : 'text-white'} size={48} />
                  )}
                  <span className={`text-xl font-bold ${(!todayRecord?.clockIn || todayRecord?.clockOut) ? 'text-gray-600' : 'text-white'}`}>
                    {clockOutMutation.isPending ? '打卡中' : todayRecord?.clockOut ? '已下班' : !todayRecord?.clockIn ? '请先上班打卡' : '下班打卡'}
                  </span>
                </div>
              </button>
            </div>

            {/* Today's Summary Card */}
            <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6">
              <h3 className="font-semibold text-slate-900 mb-6 text-center">今日工作统计</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-light text-slate-900 mb-2">
                    {todayRecord?.clockIn 
                      ? new Date(todayRecord.clockIn).toLocaleTimeString('zh-CN', { 
                          hour12: false, 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })
                      : "--:--"
                    }
                  </div>
                  <div className="text-sm text-slate-500 font-medium">上班时间</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-light text-slate-900 mb-2">
                    {todayRecord?.clockOut 
                      ? new Date(todayRecord.clockOut).toLocaleTimeString('zh-CN', { 
                          hour12: false, 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })
                      : "--:--"
                    }
                  </div>
                  <div className="text-sm text-slate-500 font-medium">下班时间</div>
                </div>
              </div>
              
              {todayRecord?.clockIn && todayRecord?.clockOut && todayRecord?.workHours && (
                <div className="mt-6 pt-6 border-t border-slate-200/50 text-center">
                  <div className="text-2xl font-light text-slate-900 mb-1">
                    {Math.floor(todayRecord.workHours / 60)}h {todayRecord.workHours % 60}m
                  </div>
                  <div className="text-sm text-slate-500 font-medium">工作时长</div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
