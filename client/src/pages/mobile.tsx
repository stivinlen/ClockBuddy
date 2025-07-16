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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Clock className="text-white" size={16} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">智能打卡</h1>
          </div>
          <Link href="/admin">
            <Button variant="ghost" size="sm">
              <Settings className="text-slate-600" size={20} />
            </Button>
          </Link>
        </div>
      </header>

      <main className="px-6 py-8">
        {/* Employee Selection */}
        {!selectedEmployeeId && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">选择员工</h2>
              {loadingEmployees ? (
                <div className="text-center py-4">加载中...</div>
              ) : (
                <div className="space-y-2">
                  {employees.map((employee) => (
                    <Button
                      key={employee.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setSelectedEmployeeId(employee.employeeId)}
                    >
                      <User className="mr-2" size={16} />
                      {employee.name} ({employee.employeeId})
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Employee Info Card */}
        {selectedEmployee && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-xl font-bold">
                      {selectedEmployee.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-800">{selectedEmployee.name}</h2>
                    <p className="text-slate-600">{selectedEmployee.department}</p>
                    <p className="text-sm text-slate-500">员工编号: {selectedEmployee.employeeId}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedEmployeeId("")}
                >
                  切换
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedEmployee && (
          <>
            {/* Current Time Display */}
            <div className="text-center mb-8">
              <div className="text-4xl font-bold text-slate-800 mb-2">
                {formatTime(currentTime)}
              </div>
              <div className="text-lg text-slate-600">
                {formatDate(currentTime)}
              </div>
            </div>

            {/* Clock Status */}
            <Card className="mb-8">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-sm text-slate-600 mb-2">当前状态</div>
                  <div className="flex items-center justify-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
                    <span className="text-lg font-medium text-slate-800">
                      {getStatusText()}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500 mt-2">
                    {getLastAction()}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Clock In/Out Buttons */}
            <div className="space-y-4">
              <Button
                className="w-full bg-secondary hover:bg-emerald-600 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                onClick={() => clockInMutation.mutate()}
                disabled={clockInMutation.isPending || (todayRecord?.clockIn && !todayRecord?.clockOut)}
                size="lg"
              >
                <LogIn className="mr-3" size={24} />
                <span className="text-xl">上班打卡</span>
              </Button>

              <Button
                className="w-full bg-accent hover:bg-amber-600 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                onClick={() => clockOutMutation.mutate()}
                disabled={clockOutMutation.isPending || !todayRecord?.clockIn || todayRecord?.clockOut}
                size="lg"
              >
                <LogOut className="mr-3" size={24} />
                <span className="text-xl">下班打卡</span>
              </Button>
            </div>

            {/* Today's Summary */}
            <Card className="mt-8">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-slate-800 mb-4">今日统计</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">
                      {todayRecord?.clockIn 
                        ? new Date(todayRecord.clockIn).toLocaleTimeString('zh-CN', { 
                            hour12: false, 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })
                        : "--:--"
                      }
                    </div>
                    <div className="text-sm text-slate-600">上班时间</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent">
                      {todayRecord?.clockOut 
                        ? new Date(todayRecord.clockOut).toLocaleTimeString('zh-CN', { 
                            hour12: false, 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })
                        : "--:--"
                      }
                    </div>
                    <div className="text-sm text-slate-600">下班时间</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
