import {
    CreateQuestionResponse,
    DeleteQuestionResponse,
    Question,
    Questions,
    QuestionsPage,
    UpdateQuestionResponse,
} from '@/types/questions';
import axios from 'axios';
import {
    ALL_PAGES_PER_PAGE,
    fetchAllPages,
    getAuthConfig,
    handleError,
    isApiError,
} from './common';
import { AnswerContent } from '@/types/answers';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export async function fetchQuestionsFromEvent(
    token: string,
    id: string | number
): Promise<Questions> {
    const data = await fetchAllPages(async (page) => {
        const res = await axios.get<QuestionsPage>(
            `${API_URL}/api/v1/questions`,
            {
                ...getAuthConfig(token),
                params: {
                    event_id: id,
                    page_no: page,
                    per_page: ALL_PAGES_PER_PAGE,
                },
            }
        );
        if (isApiError(res.data)) throw handleError(res.data);
        return res.data;
    });
    return { data };
}

export async function createQuestion(
    token: string,
    event_id: number,
    type: string,
    content: string,
    points: number
): Promise<CreateQuestionResponse> {
    const res = await axios.post(
        `${API_URL}/api/v1/questions`,
        { event_id, type, content, points },
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function updateQuestion(
    token: string,
    id: number,
    event_id: number,
    type: string,
    content?: string,
    points?: number,
    correct_answer?: AnswerContent
): Promise<UpdateQuestionResponse> {
    const res = await axios.put(
        `${API_URL}/api/v1/questions/${id}`,
        { event_id, content, type, points, correct_answer },
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function fetchQuestionById(
    token: string,
    id: number
): Promise<Question> {
    const res = await axios.get(
        `${API_URL}/api/v1/questions/${id}`,
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function deleteQuestion(
    token: string,
    id: number
): Promise<DeleteQuestionResponse> {
    const res = await axios.delete(
        `${API_URL}/api/v1/questions/${id}`,
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}
