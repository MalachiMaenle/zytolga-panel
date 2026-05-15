const BASE = "/api";

export interface User {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    email_type: "zytolga" | "personal";
    role: "user" | "admin";
    status: "active" | "suspended";
    created_at: string;
    linked_accounts: LinkedAccount[];
}

export interface LinkedAccount {
    id: string;
    provider: string;
    provider_id: string;
    provider_tag: string;
}

export interface Application {
    id: string;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    email_type: string;
    intent: string;
    discord_tag?: string;
    status: "pending" | "approved" | "rejected";
    created_at: string;
}

export interface Route {
    id: string;
    user_id: string;
    username?: string;
    domain: string;
    target_host: string;
    target_port: number;
    protocol: string;
    status: "pending_dns" | "active" | "error";
    nginx_block?: string;
    created_at: string;
}

export interface DnsRecord {
    id: string;
    name: string;
    type: string;
    value: string;
    ttl: number;
    status: string;
    gcp_managed: boolean;
}

async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem("zytolga_token");
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${BASE}${path}`, {...options, headers});

    if (res.status === 401) {
        localStorage.removeItem("zytolga_token");
        window.location.href = "/login";
        throw new Error("Unauthorized");
    }

    const text = await res.text();
    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch {
        data = text;
    }

    if (!res.ok) {
        const msg = (data as { error?: string })?.error ?? `HTTP ${res.status}`;
        throw new Error(msg);
    }
    return data as T;
}

export const api = {
    auth: {
        login: (username: string, password: string) =>
            request<{ token: string; user: User }>("/auth/login", {
                method: "POST",
                body: JSON.stringify({username, password}),
            }),
        logout: () => request("/auth/logout", {method: "POST"}),
        me: () => request<User>("/auth/me"),
    },

    applications: {
        submit: (data: {
            first_name: string; last_name: string; username: string;
            email?: string; email_type: string; intent: string;
            discord_tag?: string; tos_agreed: boolean;
        }) => request("/applications", {method: "POST", body: JSON.stringify(data)}),
        list: (status = "pending") => request<Application[]>(`/applications?status=${status}`),
        approve: (id: string) => request(`/applications/${id}/approve`, {method: "POST"}),
        reject: (id: string) => request(`/applications/${id}/reject`, {method: "POST"}),
    },

    users: {
        list: () => request<User[]>("/users"),
        me: () => request<User>("/users/me"),
        suspend: (id: string) => request(`/users/${id}/suspend`, {method: "PATCH"}),
        unsuspend: (id: string) => request(`/users/${id}/unsuspend`, {method: "PATCH"}),
        delete: (id: string) => request(`/users/${id}/delete`, {method: "PATCH"}),
        linkDiscord: (discord_tag: string) =>
            request("/users/me/link-discord", {
                method: "POST",
                body: JSON.stringify({discord_tag}),
            }),
    },

    routes: {
        list: () => request<Route[]>("/routes"),
        create: (data: { domain: string; target_host: string; target_port: number; protocol: string }) =>
            request<{
                route: Route;
                managed_dns: boolean;
                dns_instruction?: { type: string; name: string; value: string; ttl: number }
            }>(
                "/routes", {method: "POST", body: JSON.stringify(data)}
            ),
        delete: (id: string) => request(`/routes/${id}`, {method: "DELETE"}),
        checkDns: (id: string) => request<{
            propagated: boolean;
            status: string
        }>(`/routes/${id}/check-dns`, {method: "POST"}),
    },

    dns: {
        list: () => request<DnsRecord[]>("/dns"),
    },

    servers: {
        gameList: () => request<unknown[]>("/servers/game"),
        webList: () => request<unknown[]>("/servers/web"),
        control: (instanceId: string, action: string) =>
            request(`/servers/game/${instanceId}/${action}`, {method: "POST"}),
    },

    email: {
        mailboxes: () => request<unknown[]>("/email/mailboxes"),
    },

    infrastructure: {
        get: () => request<unknown>("/infrastructure"),
        save: (data: unknown) => request("/infrastructure", {method: "PUT", body: JSON.stringify(data)}),
    },
};
