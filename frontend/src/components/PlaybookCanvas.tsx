import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Handle,
  Position
} from 'reactflow';
import type { Node, Edge, NodeChange, EdgeChange, Connection } from 'reactflow';
import 'reactflow/dist/style.css';
import { Save, X, Plus, Play, Clock, HelpCircle, Activity, Zap } from 'lucide-react';
import { createPortal } from 'react-dom';

const InputHandle = () => (
  <Handle type="target" position={Position.Top} className="w-3.5 h-3.5 bg-[#6E6D65] border-2 border-surface" />
);
const OutputHandle = ({ colorClass = 'bg-[#0A0A0A]' }: { colorClass?: string }) => (
  <Handle type="source" position={Position.Bottom} className={`w-3.5 h-3.5 ${colorClass} border-2 border-surface`} />
);

const TriggerNode = ({ data }: any) => (
  <div className="bg-surface border border-[#D8B020] rounded-2xl shadow-lg w-72 overflow-hidden">
    <div className="bg-[#FEF8CE] dark:bg-[#29220E] px-4 py-2 border-b border-[#E4DFD3] dark:border-[#3C3A32] flex items-center gap-2">
      <Play size={13} className="text-[#9A5B00] dark:text-[#FDE351]" />
      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A] dark:text-[#FDE351]">Trigger</span>
    </div>
    <div className="p-4 flex flex-col gap-2.5">
      <input
        className="w-full bg-transparent border-none focus:outline-none text-sm font-semibold text-ink p-0"
        value={data.title}
        onChange={(e) => data.onChange(data.id, 'title', e.target.value)}
        placeholder="Trigger Name..."
      />
      <input
        className="field text-xs py-1.5"
        value={data.value}
        onChange={(e) => data.onChange(data.id, 'value', e.target.value)}
        placeholder="Type keyword to match..."
      />
    </div>
    <OutputHandle colorClass="bg-[#D8B020]" />
  </div>
);

const ActionNode = ({ data }: any) => (
  <div className="bg-surface border-2 border-[#0A0A0A] dark:border-[#FDE351] rounded-2xl shadow-lg w-72 overflow-hidden">
    <InputHandle />
    <div className="bg-[#0A0A0A] px-4 py-2 flex items-center gap-2">
      <Zap size={13} className="text-[#FDE351]" />
      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FDE351]">Action</span>
    </div>
    <div className="p-4 flex flex-col gap-2.5">
      <input
        className="w-full bg-transparent border-none focus:outline-none text-sm font-semibold text-ink p-0"
        value={data.title}
        onChange={(e) => data.onChange(data.id, 'title', e.target.value)}
        placeholder="Action Name..."
      />
      <textarea
        className="field text-xs py-1.5 min-h-[60px]"
        value={data.value}
        onChange={(e) => data.onChange(data.id, 'value', e.target.value)}
        placeholder="What should the AI say or send?"
      />
    </div>
    <OutputHandle colorClass="bg-[#0A0A0A] dark:bg-[#FDE351]" />
  </div>
);

const ConditionNode = ({ data }: any) => (
  <div className="bg-surface border border-[#C2410C]/40 rounded-2xl shadow-lg w-72 overflow-hidden">
    <InputHandle />
    <div className="bg-[#FDEEE6] dark:bg-[#2D1B13] px-4 py-2 border-b border-hairline flex items-center gap-2">
      <HelpCircle size={13} className="text-[#B93815] dark:text-[#FBA783]" />
      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B93815] dark:text-[#FBA783]">Condition</span>
    </div>
    <div className="p-4 flex flex-col gap-2.5">
      <input
        className="w-full bg-transparent border-none focus:outline-none text-sm font-semibold text-ink p-0"
        value={data.title}
        onChange={(e) => data.onChange(data.id, 'title', e.target.value)}
        placeholder="Condition Name..."
      />
      <input
        className="field text-xs py-1.5"
        value={data.value}
        onChange={(e) => data.onChange(data.id, 'value', e.target.value)}
        placeholder="e.g. Check if business hours"
      />
    </div>
    <OutputHandle colorClass="bg-[#C2410C]" />
  </div>
);

const DelayNode = ({ data }: any) => (
  <div className="bg-surface border border-hairline-strong rounded-2xl shadow-lg w-72 overflow-hidden">
    <InputHandle />
    <div className="bg-porcelain-deep px-4 py-2 border-b border-hairline flex items-center gap-2">
      <Clock size={13} className="text-ink-soft" />
      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">Delay</span>
    </div>
    <div className="p-4 flex flex-col gap-2.5">
      <input
        className="w-full bg-transparent border-none focus:outline-none text-sm font-semibold text-ink p-0"
        value={data.title}
        onChange={(e) => data.onChange(data.id, 'title', e.target.value)}
        placeholder="Delay Name..."
      />
      <input
        className="field text-xs py-1.5"
        value={data.value}
        onChange={(e) => data.onChange(data.id, 'value', e.target.value)}
        placeholder="e.g. 15 minutes, 2 hours"
      />
    </div>
    <OutputHandle colorClass="bg-ink-faint" />
  </div>
);

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  delay: DelayNode,
};

interface PlaybookCanvasProps {
  initialSteps: any[];
  onClose: () => void;
  onSave: (steps: any[]) => void;
}

export default function PlaybookCanvas({ initialSteps, onClose, onSave }: PlaybookCanvasProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const handleNodeChange = useCallback((id: string, field: string, value: string) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === id) {
          n.data = { ...n.data, [field]: value };
        }
        return n;
      })
    );
  }, []);

  useEffect(() => {
    // Convert linear list to nodes/edges
    const initNodes: Node[] = [];
    const initEdges: Edge[] = [];
    
    if (initialSteps && initialSteps.length > 0) {
      initialSteps.forEach((step, index) => {
        initNodes.push({
          id: step.id,
          type: step.type,
          position: { x: 250, y: 50 + (index * 200) },
          data: { ...step, onChange: handleNodeChange }
        });
        
        if (index > 0) {
          initEdges.push({
            id: `e${initialSteps[index-1].id}-${step.id}`,
            source: initialSteps[index-1].id,
            target: step.id,
            animated: true,
            style: { stroke: '#d8b020', strokeWidth: 2 }
          });
        }
      });
    } else {
      initNodes.push({
        id: '1',
        type: 'trigger',
        position: { x: 250, y: 100 },
        data: { id: '1', title: '', value: '', onChange: handleNodeChange }
      });
    }
    
    setNodes(initNodes);
    setEdges(initEdges);
  }, [initialSteps, handleNodeChange]);

  const onNodesChange = useCallback((changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onConnect = useCallback((params: Connection | Edge) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#d8b020', strokeWidth: 2 } }, eds)), []);

  const addNode = (type: 'trigger' | 'action' | 'condition' | 'delay') => {
    const id = Date.now().toString();
    const lastNode = nodes[nodes.length - 1];
    const yPos = lastNode ? lastNode.position.y + 200 : 100;
    
    const newNode: Node = {
      id,
      type,
      position: { x: 250, y: yPos },
      data: { id, title: '', value: '', type, onChange: handleNodeChange }
    };
    
    setNodes((nds) => [...nds, newNode]);
    
    // Auto-connect to the last node ONLY if the new node is not a Trigger 
    // (since Triggers are starting points and don't have input handles)
    if (lastNode && type !== 'trigger') {
      setEdges((eds) => [...eds, {
        id: `e${lastNode.id}-${id}`,
        source: lastNode.id,
        target: id,
        animated: true,
        style: { stroke: '#d8b020', strokeWidth: 2 }
      }]);
    }
  };

  const handleSave = () => {
    // Sort nodes by Y position to infer a linear array for the backend execution engine
    // (since our backend currently executes linearly for triggers -> actions)
    const sortedNodes = [...nodes].sort((a, b) => a.position.y - b.position.y);
    const stepsToSave = sortedNodes.map(n => ({
      id: n.id,
      type: n.type,
      title: n.data.title || '',
      value: n.data.value || ''
    }));
    onSave(stepsToSave);
  };

  const content = (
    <div className="crm-layout fixed inset-0 z-[9999] flex flex-col bg-porcelain">
      <div className="h-16 bg-surface border-b border-hairline flex items-center justify-between px-6 shrink-0 relative z-10 w-full">
        <div className="flex items-center gap-3.5">
          <button onClick={onClose} className="btn btn-ghost btn-icon btn-sm" aria-label="Close builder">
            <X size={18} />
          </button>
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0A0A0A] text-[#FDE351]">
                <Activity size={13} />
              </span>
              Visual Playbook Builder
            </h2>
            <p className="text-xs text-ink-soft">Drag and drop nodes to map your automation</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-porcelain-deep p-1 rounded-xl border border-hairline">
            <button onClick={() => addNode('trigger')} className="btn btn-ghost btn-sm text-ink">
              <Plus size={14} /> Trigger
            </button>
            <button onClick={() => addNode('condition')} className="btn btn-ghost btn-sm text-ink">
              <Plus size={14} /> Condition
            </button>
            <button onClick={() => addNode('action')} className="btn btn-ghost btn-sm text-ink">
              <Plus size={14} /> Action
            </button>
            <button onClick={() => addNode('delay')} className="btn btn-ghost btn-sm text-ink">
              <Plus size={14} /> Delay
            </button>
          </div>

          <button onClick={handleSave} className="btn btn-primary px-5">
            <Save size={15} />
            <span>Save Flow</span>
          </button>
        </div>
      </div>

      <div className="flex-grow w-full relative h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-porcelain"
        >
          <Background color="#b5b2a8" gap={18} size={1} />
          <Controls className="bg-surface border border-hairline shadow-md" />
          <MiniMap className="bg-surface border border-hairline shadow-md" maskColor="rgba(10,10,10,0.08)" />
        </ReactFlow>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
