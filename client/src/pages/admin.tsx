import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Clock, 
  BarChart3, 
  Users, 
  List, 
  Smartphone,
  UserCheck,
  AlertCircle,
  TrendingUp
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import RecordsTable from "@/components/admin/records-table";
import EmployeeModal from "@/components/admin/employee-modal";

interface Stats {
  totalEmployees: number;
  todayAttendance: number;
  lateCount: number;
  averageHours: number;
}

export default function AdminPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");

  // Fetch statistics
  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/stats/today"],
  });

  // Update time every second
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('zh-CN');
  };

  const navItems = [
    { id: "dashboard", label: "仪表盘", icon: BarChart3 },
    { id: "records", label: "打卡记录", icon: List },
    { id: "employees", label: "员工管理", icon: Users },
    { id: "reports", label: "统计报表", icon: TrendingUp },
  ];

  const departments = ["技术部", "销售部", "行政部", "财务部"];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 bg-primary">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Clock className="text-primary" size={16} />
              </div>
              <span className="text-white font-bold text-lg">打卡管理系统</span>
            </div>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? "bg-slate-100 text-primary"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="mr-3" size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="px-4 py-4 border-t border-slate-200">
            <Link href="/mobile">
              <Button variant="ghost" className="w-full justify-start">
                <Smartphone className="mr-3" size={20} />
                移动端视图
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-slate-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-800">
              {navItems.find(item => item.id === activeTab)?.label || "仪表盘"}
            </h1>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-slate-600">
                {formatDateTime(currentTime)}
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                  <Users className="text-slate-600" size={16} />
                </div>
                <span className="text-sm font-medium text-slate-700">管理员</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-8">
          {activeTab === "dashboard" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
            </>
          )}

          {/* Search and Filters */}
          {(activeTab === "records" || activeTab === "employees") && (
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  <h2 className="text-xl font-semibold text-slate-800">
                    {activeTab === "records" ? "打卡记录" : "员工管理"}
                  </h2>
                  <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                    <Input
                      placeholder="搜索员工..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full sm:w-auto"
                    />
                    <Select value={selectedDepartment || "all"} onValueChange={(value) => setSelectedDepartment(value === "all" ? "" : value)}>
                      <SelectTrigger className="w-full sm:w-auto">
                        <SelectValue placeholder="所有部门" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">所有部门</SelectItem>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {activeTab === "records" && (
                      <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full sm:w-auto"
                      />
                    )}
                    <Button onClick={() => setIsEmployeeModalOpen(true)}>
                      添加员工
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content based on active tab */}
          {activeTab === "records" && (
            <RecordsTable
              searchTerm={searchTerm}
              selectedDepartment={selectedDepartment}
              selectedDate={selectedDate}
            />
          )}

          {activeTab === "employees" && (
            <RecordsTable
              searchTerm={searchTerm}
              selectedDepartment={selectedDepartment}
              selectedDate={selectedDate}
              showEmployeesOnly={true}
            />
          )}

          {activeTab === "reports" && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center py-12">
                  <BarChart3 className="mx-auto mb-4 text-slate-400" size={48} />
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">统计报表</h3>
                  <p className="text-slate-600">统计报表功能正在开发中</p>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Employee Modal */}
      <EmployeeModal
        isOpen={isEmployeeModalOpen}
        onClose={() => setIsEmployeeModalOpen(false)}
      />
    </div>
  );
}
