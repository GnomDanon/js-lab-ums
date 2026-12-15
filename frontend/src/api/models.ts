export type Tokens = { accessToken: string; sessionId: string }

export type Ticket = { id: string }

export type User = {
	id: string
	firstName: string
	lastName: string
	middleName: string | null
	username: string
	email: string
	phone: string | null
}

export type SecurityInfo = {
	hasPassword: boolean
	google: string | null
	googleEnabled: boolean
	passkeys: { id: string; name: string; createdAt: string }[]
}
