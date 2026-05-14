import { useEffect, useState } from "react";
import { Card, CardTitle, PageHead, Btn, FormGroup, Input, Note } from "../../components/ui";
import { api } from "../../lib/api";

interface NodeSpec {
  cpu: string;
  ram: string;
  storage: string;
  connection: string;
}

interface InfraNode {
  id: string;
  label: string;
  location: string;
  lat: number;
  lng: number;
  status: "online" | "pending" | "offline";
  specs: NodeSpec;
  services: string[];
}

interface SecurityItem {
  title: string;
  detail: string;
}

interface InfraData {
  nodes: InfraNode[];
  security: SecurityItem[];
  backups: string;
  contact_discord: string;
}

const DEFAULT: InfraData = {
  nodes: [],
  security: [
    { title: "Firewall", detail: "" },
    { title: "Access control", detail: "All accounts provisioned via API. No shared root access. SSH key-only for admin." },
    { title: "TLS / SSL", detail: "Let's Encrypt certs auto-renewed via HestiaCP and Stalwart. All traffic encrypted." },
    { title: "Backups", detail: "" },
  ],
  backups: "",
  contact_discord: "",
};

export default function AdminInfrastructureSettings() {
  const [data, setData] = useState<InfraData>(DEFAULT);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.infrastructure.get().then((d: any) => {
      if (d) setData(d as InfraData);
    }).catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.infrastructure.save(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      alert("Save failed: " + (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const setNode = (i: number, field: string, value: string) => {
    setData(d => {
      const nodes = [...d.nodes];
      if (field.startsWith("specs.")) {
        nodes[i] = { ...nodes[i], specs: { ...nodes[i].specs, [field.slice(6)]: value } };
      } else if (field === "services") {
        nodes[i] = { ...nodes[i], services: value.split(",").map(s => s.trim()).filter(Boolean) };
      } else if (field === "lat" || field === "lng") {
        nodes[i] = { ...nodes[i], [field]: parseFloat(value) || 0 };
      } else {
        nodes[i] = { ...nodes[i], [field]: value };
      }
      return { ...d, nodes };
    });
  };

  const addNode = () => {
    setData(d => ({
      ...d,
      nodes: [...d.nodes, {
        id: `node${d.nodes.length + 1}`,
        label: "New Node",
        location: "",
        lat: 0,
        lng: 0,
        status: "pending",
        specs: { cpu: "", ram: "", storage: "", connection: "" },
        services: [],
      }],
    }));
  };

  const removeNode = (i: number) => {
    setData(d => ({ ...d, nodes: d.nodes.filter((_, j) => j !== i) }));
  };

  const setSecurity = (i: number, field: "title" | "detail", value: string) => {
    setData(d => {
      const security = [...d.security];
      security[i] = { ...security[i], [field]: value };
      return { ...d, security };
    });
  };

  const addSecurity = () => {
    setData(d => ({ ...d, security: [...d.security, { title: "", detail: "" }] }));
  };

  const removeSecurity = (i: number) => {
    setData(d => ({ ...d, security: d.security.filter((_, j) => j !== i) }));
  };

  return (
    <div>
      <PageHead icon="ti-server-cog">Infrastructure settings</PageHead>
      <Note>
        This controls everything shown on the public Infrastructure page — node specs, locations on the map, security details, and contact info.
      </Note>

      {/* Nodes */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "14px 0 8px" }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text)" }}>Server nodes</div>
        <Btn size="sm" variant="ghost" onClick={addNode}>
          <i className="ti ti-plus" style={{ fontSize: 12 }} /> Add node
        </Btn>
      </div>

      {data.nodes.map((node, i) => (
        <Card key={node.id}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--amethyst)" }}>Node {i + 1}</div>
            <Btn size="sm" onClick={() => removeNode(i)} style={{ color: "var(--danger-text)" }}>
              <i className="ti ti-trash" style={{ fontSize: 12 }} /> Remove
            </Btn>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            <FormGroup label="Label">
              <Input value={node.label} onChange={e => setNode(i, "label", e.target.value)} placeholder="Node 1 — Primary" />
            </FormGroup>
            <FormGroup label="Status">
              <select
                value={node.status}
                onChange={e => setNode(i, "status", e.target.value)}
                style={{ width: "100%", fontSize: 12, padding: "7px 10px", borderRadius: "var(--radius-md)", border: "0.5px solid var(--border)", background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font)" }}
              >
                <option value="online">Online</option>
                <option value="pending">Pending / Building</option>
                <option value="offline">Offline</option>
              </select>
            </FormGroup>
            <FormGroup label="Location name">
              <Input value={node.location} onChange={e => setNode(i, "location", e.target.value)} placeholder="Philadelphia, PA, USA" />
            </FormGroup>
            <FormGroup label="Services (comma separated)">
              <Input value={node.services.join(", ")} onChange={e => setNode(i, "services", e.target.value)} placeholder="Proxmox VE, AMP, HestiaCP" />
            </FormGroup>
            <FormGroup label="Latitude" note="e.g. 39.9526 for Philadelphia">
              <Input value={node.lat} onChange={e => setNode(i, "lat", e.target.value)} type="number" placeholder="39.9526" />
            </FormGroup>
            <FormGroup label="Longitude" note="e.g. -75.1652 for Philadelphia">
              <Input value={node.lng} onChange={e => setNode(i, "lng", e.target.value)} type="number" placeholder="-75.1652" />
            </FormGroup>
          </div>

          <div style={{ fontSize: 11, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 8 }}>Hardware specs</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <FormGroup label="CPU">
              <Input value={node.specs.cpu} onChange={e => setNode(i, "specs.cpu", e.target.value)} placeholder="AMD Ryzen 9 5900X" />
            </FormGroup>
            <FormGroup label="RAM">
              <Input value={node.specs.ram} onChange={e => setNode(i, "specs.ram", e.target.value)} placeholder="64 GB DDR4" />
            </FormGroup>
            <FormGroup label="Storage">
              <Input value={node.specs.storage} onChange={e => setNode(i, "specs.storage", e.target.value)} placeholder="2TB NVMe + 8TB HDD" />
            </FormGroup>
            <FormGroup label="Connection">
              <Input value={node.specs.connection} onChange={e => setNode(i, "specs.connection", e.target.value)} placeholder="1 Gbps symmetric" />
            </FormGroup>
          </div>
        </Card>
      ))}

      {data.nodes.length === 0 && (
        <div style={{ fontSize: 12, color: "var(--text-tertiary)", padding: "12px 0", textAlign: "center" }}>
          No nodes yet — click "Add node" to get started.
        </div>
      )}

      {/* Security */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "14px 0 8px" }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text)" }}>Security details</div>
        <Btn size="sm" variant="ghost" onClick={addSecurity}>
          <i className="ti ti-plus" style={{ fontSize: 12 }} /> Add item
        </Btn>
      </div>

      <Card>
        {data.security.map((item, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "160px 1fr 32px", gap: 8, marginBottom: 10, alignItems: "start" }}>
            <Input value={item.title} onChange={e => setSecurity(i, "title", e.target.value)} placeholder="Title" />
            <Input value={item.detail} onChange={e => setSecurity(i, "detail", e.target.value)} placeholder="Details shown publicly" />
            <button onClick={() => removeSecurity(i)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--danger-text)", fontSize: 16, padding: "7px 0" }}>
              <i className="ti ti-x" />
            </button>
          </div>
        ))}
      </Card>

      {/* Contact */}
      <Card>
        <CardTitle icon="ti-brand-discord">Contact</CardTitle>
        <FormGroup label="Your Discord handle (shown on the infrastructure page)">
          <Input value={data.contact_discord} onChange={e => setData(d => ({ ...d, contact_discord: e.target.value }))} placeholder="zytolga" />
        </FormGroup>
      </Card>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
        <Btn variant="primary" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Btn>
        {saved && <span style={{ fontSize: 12, color: "var(--success-text)" }}>✓ Saved</span>}
      </div>
    </div>
  );
}
