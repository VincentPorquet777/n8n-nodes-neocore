import type { INodeProperties } from 'n8n-workflow';

const showFor = (operation: string[]) => ({
	show: {
		resource: ['memory'],
		operation,
	},
});

const project: INodeProperties = {
	displayName: 'Project',
	name: 'project',
	type: 'string',
	default: '',
	description: 'Only this project (part of its folder name)',
};

const host: INodeProperties = {
	displayName: 'AI App',
	name: 'host',
	type: 'string',
	default: '',
	placeholder: 'claude-code',
	description: 'Only chats from this AI app, for example claude-code, codex, chatgpt or note',
};

const since: INodeProperties = {
	displayName: 'Since',
	name: 'since',
	type: 'string',
	default: '',
	placeholder: 'YYYY-MM-DD',
	description: 'Only from this date (UTC)',
};

const until: INodeProperties = {
	displayName: 'Until',
	name: 'until',
	type: 'string',
	default: '',
	placeholder: 'YYYY-MM-DD',
	description: 'Only up to this date (UTC)',
};

const limit: INodeProperties = {
	displayName: 'Limit',
	name: 'limit',
	type: 'number',
	typeOptions: {
		minValue: 1,
		maxValue: 50,
	},
	default: 50,
	description: 'Max number of results to return',
};

const words: INodeProperties = {
	displayName: 'Words',
	name: 'query',
	type: 'string',
	default: '',
	description: 'Only items that match these words',
};

export const memoryOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['memory'],
			},
		},
		options: [
			{
				name: 'Get Chats',
				value: 'getChats',
				description: 'List recent chats with their summary cards',
				action: 'Get chats from memory',
			},
			{
				name: 'Get Facts',
				value: 'getFacts',
				description: 'List settled facts and lessons, newest first',
				action: 'Get facts from memory',
			},
			{
				name: 'Get Profile',
				value: 'getProfile',
				description: 'Get the profile NeoCore keeps about you',
				action: 'Get memory profile',
			},
			{
				name: 'Get Timeline',
				value: 'getTimeline',
				description: 'Show what was said over a period, in order',
				action: 'Get memory timeline',
			},
			{
				name: 'Open',
				value: 'open',
				description: 'Open a search hit, fact, chat or thread in full',
				action: 'Open memory item',
			},
			{
				name: 'Remember',
				value: 'remember',
				description: 'Save a note to memory',
				action: 'Remember note',
			},
			{
				name: 'Search',
				value: 'search',
				description: 'Search past chats, facts and chat cards by meaning or exact words',
				action: 'Search memory',
			},
		],
		default: 'search',
	},
];

export const memoryFields: INodeProperties[] = [
	/* search */
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'What did we decide about the launch date?',
		description: 'What to look for, in plain words',
		displayOptions: showFor(['search']),
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: showFor(['search']),
		options: [host, limit, project, since, until],
	},

	/* remember */
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		required: true,
		default: '',
		typeOptions: {
			rows: 4,
		},
		placeholder: 'The client prefers invoices on the first Monday of the month',
		description: 'The note to save. It becomes a fact any connected AI can find later.',
		displayOptions: showFor(['remember']),
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: showFor(['remember']),
		options: [
			{
				displayName: 'Holds From',
				name: 'from',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				description: 'The date the note starts to hold, if later than today',
			},
			{
				displayName: 'Holds Until',
				name: 'until',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				description: 'The last day the note holds',
			},
			project,
		],
	},

	/* open */
	{
		displayName: 'Open By',
		name: 'openBy',
		type: 'options',
		options: [
			{
				name: 'Chat',
				value: 'chat',
				description: "A chat's key, session ID or title",
			},
			{
				name: 'ID',
				value: 'id',
				description: 'An ID from a search result or fact, such as fact_… or ev_…',
			},
			{
				name: 'Thread',
				value: 'thread',
				description: "A thread's name: one subject followed across every chat",
			},
		],
		default: 'id',
		displayOptions: showFor(['open']),
	},
	{
		displayName: 'Reference',
		name: 'reference',
		type: 'string',
		required: true,
		default: '',
		description: 'The ID, chat or thread to open',
		displayOptions: showFor(['open']),
	},

	/* lists */
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: showFor(['getFacts']),
		options: [
			{
				displayName: 'As Of',
				name: 'as_of',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				description: 'Facts as they held on this date',
			},
			host,
			limit,
			project,
			since,
			until,
			words,
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: showFor(['getChats']),
		options: [host, limit, since, until, words],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: showFor(['getTimeline']),
		options: [host, limit, project, since, until],
	},
];
