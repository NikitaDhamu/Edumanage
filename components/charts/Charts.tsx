"use client";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardTitle } from "@/components/ui/card";

const COLORS = ["#2563EB", "#172554", "#16A34A", "#F59E0B", "#EF4444", "#0EA5E9"];
type Datum = { name: string; value: number };

const Frame = ({ title, children, empty }: { title: string; children: React.ReactNode; empty: boolean }) => (
  <Card>
    <CardTitle>{title}</CardTitle>
    <div className="h-56">{empty ? <p className="grid h-full place-items-center text-sm text-muted">No data yet</p> : <ResponsiveContainer width="100%" height="100%">{children as any}</ResponsiveContainer>}</div>
  </Card>
);

export const BarCard = ({ title, data, color = "#2563EB" }: { title: string; data: Datum[]; color?: string }) => (
  <Frame title={title} empty={!data.length}>
    <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} /></BarChart>
  </Frame>
);

export const LineCard = ({ title, data, color = "#2563EB" }: { title: string; data: Datum[]; color?: string }) => (
  <Frame title={title} empty={!data.length}>
    <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={{ r: 3 }} /></LineChart>
  </Frame>
);

export const PieCard = ({ title, data }: { title: string; data: Datum[] }) => (
  <Frame title={title} empty={!data.length || data.every((d) => d.value === 0)}>
    <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} label>{data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart>
  </Frame>
);
