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

interface ClockInterfaceProps {
  selectedEmployeeId?: string;
  onEmployeeSelect?: (employeeId: string) => void;
}

export default function ClockInterface({ 
  selectedEmployeeId, 
  onEmployeeSelect 
}: ClockInterfaceProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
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
      return `下班打卡: 今日 ${new Date(todayRecord.clockOut).toLocaleTimeString('zh-CN', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`;
    }
    if (todayRecord?.clockIn) {
      return `上班打卡: 今日 ${new Date(todayRecord.clockIn).toLocaleTimeString('zh-CN', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`;
    }
    return "今日未打卡";
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2);
  };

  // Employee Selection Screen
  if (!selectedEmployeeId) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">选择员工</h2>
            {loadingEmployees ? (
              <div className="text-center py-8">
                <div className="animate-pulse flex flex-col items-center">
                  <div className="w-8 h-8 bg-slate-300 rounded-full mb-3"></div>
                  <div className="text-slate-500">加载中...</div>
                </div>
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-8">
                <User className="mx-auto mb-3 text-slate-400" size={32} />
                <p className="text-slate-500">暂无员工信息</p>
                <p className="text-sm text-slate-400 mt-1">请联系管理员添加员工</p>
              </div>
            ) : (
              <div className="space-y-3">
                {employees.map((employee) => (
                  <Button
                    key={employee.id}
                    variant="outline"
                    className="w-full justify-start p-4 h-auto hover:bg-slate-50 transition-colors"
                    onClick={() => onEmployeeSelect?.(employee.employeeId)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {getInitials(employee.name)}
                        </span>
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-slate-800">{employee.name}</div>
                        <div className="text-sm text-slate-500">{employee.department} - {employee.employeeId}</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main Clock Interface
  return (
    <div className="space-y-6">
      {/* Employee Info Card */}
      {selectedEmployee && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xl font-bold">
                    {getInitials(selectedEmployee.name)}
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
                onClick={() => onEmployeeSelect?.("")}
                className="text-slate-600 hover:text-slate-800"
              >
                切换
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Time Display */}
      <div className="text-center">
        <div className="text-4xl font-bold text-slate-800 mb-2">
          {formatTime(currentTime)}
        </div>
        <div className="text-lg text-slate-600">
          {formatDate(currentTime)}
        </div>
      </div>

      {/* Clock Status */}
      <Card>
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
          className="w-full bg-secondary hover:bg-emerald-600 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 touch-button"
          onClick={() => clockInMutation.mutate()}
          disabled={clockInMutation.isPending || (todayRecord?.clockIn && !todayRecord?.clockOut)}
          size="lg"
        >
          <div className="flex items-center justify-center space-x-3">
            <LogIn size={24} />
            <span className="text-xl">上班打卡</span>
          </div>
        </Button>

        <Button
          className="w-full bg-accent hover:bg-amber-600 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 touch-button"
          onClick={() => clockOutMutation.mutate()}
          disabled={clockOutMutation.isPending || !todayRecord?.clockIn || todayRecord?.clockOut}
          size="lg"
        >
          <div className="flex items-center justify-center space-x-3">
            <LogOut size={24} />
            <span className="text-xl">下班打卡</span>
          </div>
        </Button>
      </div>

      {/* Today's Summary */}
      <Card>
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
    </div>
  );
}
