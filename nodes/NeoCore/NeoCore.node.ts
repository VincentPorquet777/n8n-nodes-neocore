import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type IHttpRequestOptions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';

import { memoryFields, memoryOperations } from './MemoryDescription';

/** The NeoCore REST route behind each operation: POST {baseUrl}/v1/memory/<route>. */
const ROUTES: Record<string, string> = {
	search: 'search',
	remember: 'remember',
	getProfile: 'profile',
	open: 'open',
	getFacts: 'facts',
	getChats: 'chats',
	getTimeline: 'timeline',
};

/** Drop empty optional fields so the server applies its own defaults. */
function compact(values: IDataObject): IDataObject {
	const out: IDataObject = {};
	for (const [key, value] of Object.entries(values)) {
		if (value === '' || value === undefined || value === null) continue;
		out[key] = value;
	}
	return out;
}

export class NeoCore implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'NeoCore',
		name: 'neoCore',
		icon: { light: 'file:neocore.svg', dark: 'file:neocore.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Search and add to NeoCore, the memory of your past AI chats (Claude, ChatGPT, Codex, Grok and more)',
		defaults: {
			name: 'NeoCore',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'neoCoreApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Memory',
						value: 'memory',
					},
				],
				default: 'memory',
			},
			...memoryOperations,
			...memoryFields,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('neoCoreApi');
		const baseUrl = String(credentials.baseUrl).replace(/\/+$/, '');

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i) as string;
			const route = ROUTES[operation];
			if (!route) {
				throw new NodeOperationError(this.getNode(), `The operation "${operation}" is not known`, {
					itemIndex: i,
				});
			}

			let body: IDataObject = {};
			if (operation === 'search') {
				body = {
					query: this.getNodeParameter('query', i) as string,
					...(this.getNodeParameter('options', i, {}) as IDataObject),
				};
			} else if (operation === 'remember') {
				body = {
					text: this.getNodeParameter('text', i) as string,
					...(this.getNodeParameter('options', i, {}) as IDataObject),
				};
			} else if (operation === 'open') {
				const openBy = this.getNodeParameter('openBy', i) as string;
				body = { [openBy]: this.getNodeParameter('reference', i) as string };
			} else if (operation !== 'getProfile') {
				body = this.getNodeParameter('filters', i, {}) as IDataObject;
			}

			const request: IHttpRequestOptions = {
				method: 'POST',
				url: `${baseUrl}/v1/memory/${route}`,
				headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
				// Sent as text: n8n leaves an empty object out of the request, and NeoCore
				// wants a JSON body even when an operation has nothing to pass ({}).
				body: JSON.stringify(compact(body)),
				json: true,
			};

			try {
				const reply = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'neoCoreApi',
					request,
				)) as IDataObject;
				returnData.push({
					json: { operation, text: String(reply.text ?? '') },
					pairedItem: { item: i },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { operation, error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
