import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Users, ShieldCheck, Lock, Globe, Building, Map, Home, ArrowUpRight } from 'lucide-react';

const stats = [
  { name: 'Total Users', stat: '1,204', icon: Users, change: '12%', changeType: 'increase' },
  { name: 'Roles Defined', stat: '9', icon: ShieldCheck, change: '0%', changeType: 'neutral' },
  { name: 'Permissions', stat: '152', icon: Lock, change: '2.5%', changeType: 'increase' },
  { name: 'Countries', stat: '1', icon: Globe, change: '0%', changeType: 'neutral' },
  { name: 'Provinces', stat: '8', icon: Building, change: '0%', changeType: 'neutral' },
  { name: 'Cities', stat: '145', icon: Map, change: '5.2%', changeType: 'increase' },
];

const Dashboard = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
        {stats.map((item) => (
          <Card key={item.name} className="bg-secondary/50 border-secondary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{item.name}</CardTitle>
              <item.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{item.stat}</div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center">
                <ArrowUpRight className={`h-4 w-4 ${item.changeType === 'increase' ? 'text-green-500' : 'text-red-500'} mr-1`} />
                {item.change} vs last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-10">
        <h2 className="text-xl font-semibold text-foreground mb-4">Recent Activity</h2>
        <Card className="bg-secondary/50 border-secondary">
            <CardContent className="p-6">
                <p className="text-muted-foreground">Activity feed will be displayed here.</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
