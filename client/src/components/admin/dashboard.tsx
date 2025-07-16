import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  UserCheck,
  AlertCircle,
  Users,
  TrendingUp,
  Clock,
  CalendarDays
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Stats {
  totalEmployees: number;
  todayAttendance: number;
  lateCount: number;
  averageHours: number;
}

interface Employee {
  id: number;
  name: string;
  employeeId: string;
  department: string;
  position?: string;
}

interface AttendanceRecordWithEmployee {
  id: number;
  employeeId: number;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: string;
  workHours?: number;
  employee: Employee;
}

export default function Dashboard() {
  // Fetch statistics
  const { data: stats, isLoading: loadingStats } = useQuery<Stats>({
    queryKey: ["/api/stats/today"],
  });

  // Fetch recent attendance records
  const { data: recentRecords = [], isLoading: loadingRecords } = useQuery<AttendanceRecordWithEmployee[]>({
    queryKey: ["/api/attendance"],
  });

  const todayRecords = recentRecords.filter(record => {
    const recordDate = new Date(record.date);
    const today = new Date();
    return recordDate.toDateString() === today.toDateString();
  }).slice(0, 5);

  const formatTime = (dateTime?: string) => {
    if (!dateTime) return "--:--";
    return new Date(dateTime).toLocaleTimeString('zh-CN', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "normal":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            正常
          </span>
        );
      case "late":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            迟到
          </span>
        );
      case "early":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            早退
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const getInitials = (name: string) => {
    return name.charAt(0);
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      "from-blue-500 to-indigo-600",
      "from-green-500 to-emerald-600", 
      "from-purple-500 to-pink-600",
      "from-orange-500 to-red-600",
      "from-cyan-500 to-blue-600",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loadingStats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-4 bg-slate-300 rounded w-20 mb-2"></div>
                      <div className="h-8 bg-slate-300 rounded w-12"></div>
                    </div>
                    <div className="w-12 h-12 bg-slate-300 rounded-lg"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">今日出勤</p>
                <p className="text-3xl font-bold text-secondary">
                  {stats?.todayAttendance || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <UserCheck className="text-secondary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">迟到人数</p>
                <p className="text-3xl font-bold text-red-500">
                  {stats?.lateCount || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="text-red-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">总员工数</p>
                <p className="text-3xl font-bold text-primary">
                  {stats?.totalEmployees || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="text-primary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">平均工时</p>
                <p className="text-3xl font-bold text-accent">
                  {stats?.averageHours || 0}h
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-accent" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Clock-ins */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock size={20} />
              <span>今日打卡记录</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingRecords ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-3">
                    <div className="w-10 h-10 bg-slate-300 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-slate-300 rounded w-3/4 mb-1"></div>
                      <div className="h-3 bg-slate-300 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : todayRecords.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="mx-auto mb-3 text-slate-400" size={32} />
                <p className="text-slate-500">今日暂无打卡记录</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todayRecords.map((record) => (
                  <div key={record.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${getAvatarColor(record.employee.name)} rounded-full flex items-center justify-center`}>
                        <span className="text-white text-sm font-medium">
                          {getInitials(record.employee.name)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-slate-800">{record.employee.name}</div>
                        <div className="text-sm text-slate-500">{record.employee.department}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-slate-800">
                        {formatTime(record.clockIn)}
                      </div>
                      <div className="mt-1">
                        {getStatusBadge(record.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp size={20} />
              <span>今日概览</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">出勤率</span>
                <span className="font-semibold text-slate-800">
                  {stats?.totalEmployees ? 
                    Math.round((stats.todayAttendance / stats.totalEmployees) * 100) : 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">准时率</span>
                <span className="font-semibold text-slate-800">
                  {stats?.todayAttendance ? 
                    Math.round(((stats.todayAttendance - stats.lateCount) / stats.todayAttendance) * 100) : 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">平均打卡时间</span>
                <span className="font-semibold text-slate-800">09:15</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">最早打卡</span>
                <span className="font-semibold text-slate-800">
                  {todayRecords.length > 0 ? 
                    Math.min(...todayRecords
                      .filter(r => r.clockIn)
                      .map(r => new Date(r.clockIn!).getHours() * 60 + new Date(r.clockIn!).getMinutes())
                    ).toString().replace(/(\d{1,2})(\d{2})/, '$1:$2') : '--:--'
                  }
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>部门统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {["技术部", "销售部", "行政部", "财务部"].map((dept) => {
              const deptRecords = todayRecords.filter(r => r.employee.department === dept);
              const deptTotal = recentRecords.filter(r => r.employee.department === dept).length;
              
              return (
                <div key={dept} className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="font-medium text-slate-800 mb-1">{dept}</div>
                  <div className="text-2xl font-bold text-primary mb-1">{deptRecords.length}</div>
                  <div className="text-sm text-slate-500">今日出勤</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
