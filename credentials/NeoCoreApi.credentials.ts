import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class NeoCoreApi implements ICredentialType {
	name = 'neoCoreApi';

	displayName = 'NeoCore API';

	icon: Icon = { light: 'file:../nodes/NeoCore/neocore.svg', dark: 'file:../nodes/NeoCore/neocore.dark.svg' };

	documentationUrl = 'https://github.com/VincentPorquet777/n8n-nodes-neocore#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Device Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'A device key from the Devices section of your NeoCore Cloud account page, or one made with your own NeoCore server',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://cloud.aiforge.uk',
			required: true,
			description:
				'Keep the default for NeoCore Cloud. For your own NeoCore server, enter its address (for example https://memory.example.com).',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}',
			url: '/v1/health',
			method: 'GET',
		},
	};
}
