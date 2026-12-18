"use client"

import * as React from "react"
import { RbacMatrix, type RbacRole, type RbacResource, type RbacValue } from "@/components/ui/rbac-permission-matrix"

const ROLES: RbacRole[] = [
  { id: "owner", name: "Owner", locked: true },
  { id: "admin", name: "Admin", inheritsFrom: "owner" },
  { id: "member", name: "Member", inheritsFrom: "admin" },
  { id: "guest", name: "Guest", inheritsFrom: "member" },
]

const RESOURCES: RbacResource[] = [
  { id: "billing", label: "Billing", group: "workspace" },
  { id: "members", label: "Members", group: "workspace" },
  { id: "projects", label: "Projects", group: "content" },
  { id: "deploys", label: "Deployments", group: "content" },
  { id: "audit", label: "Audit log", group: "security" },
]

const INITIAL: RbacValue = {
  owner: { billing: "allow", members: "allow", projects: "allow", deploys: "allow", audit: "allow" },
  admin: { billing: "deny" },
  member: { projects: "allow", deploys: "allow" },
  guest: { projects: "allow", deploys: "deny" },
}

export function RbacPermissionMatrixDemo() {
  const [value, setValue] = React.useState<RbacValue>(INITIAL)
  return (
    <div className="demo-center">
      <RbacMatrix roles={ROLES} resources={RESOURCES} value={value} onChange={setValue} />
    </div>
  )
}

export default RbacPermissionMatrixDemo
