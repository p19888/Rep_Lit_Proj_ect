--
-- PostgreSQL database dump
--

\restrict hXErSUZlK1CAgWqUPW5gN2BpZYSi5e2e7xVGDdFEh52ROZtNkR7Z6FdQ2JOJ4RL

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: dependants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dependants (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    name text NOT NULL,
    relationship text NOT NULL
);


--
-- Name: dependants_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.dependants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dependants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dependants_id_seq OWNED BY public.dependants.id;


--
-- Name: medical_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_records (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    visit_date timestamp without time zone DEFAULT now() NOT NULL,
    description text NOT NULL,
    amount integer NOT NULL,
    dependant_id integer
);


--
-- Name: medical_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_records_id_seq OWNED BY public.medical_records.id;


--
-- Name: salary_deductions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.salary_deductions (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    amount integer NOT NULL,
    deduction_month text NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: salary_deductions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.salary_deductions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: salary_deductions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.salary_deductions_id_seq OWNED BY public.salary_deductions.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    name text NOT NULL,
    role text DEFAULT 'employee'::text NOT NULL,
    require_password_change boolean DEFAULT true NOT NULL,
    medical_threshold integer DEFAULT 0 NOT NULL,
    security_question text,
    security_answer text,
    deducted_amount integer DEFAULT 0 NOT NULL,
    previous_password text,
    email text,
    threshold_notified boolean DEFAULT false NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: dependants id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dependants ALTER COLUMN id SET DEFAULT nextval('public.dependants_id_seq'::regclass);


--
-- Name: medical_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records ALTER COLUMN id SET DEFAULT nextval('public.medical_records_id_seq'::regclass);


--
-- Name: salary_deductions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salary_deductions ALTER COLUMN id SET DEFAULT nextval('public.salary_deductions_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: dependants; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (17, 6, 'Dependant 1', 'Dependant 1');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (18, 6, 'Dependant 2', 'Dependant 2');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (19, 6, 'Dependant 3', 'Dependant 3');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (20, 6, 'Dependant 4', 'Dependant 4');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (21, 6, 'Dependant 5', 'Dependant 5');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (22, 7, 'Dependant 1', 'Dependant 1');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (23, 7, 'Dependant 2', 'Dependant 2');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (24, 7, 'Dependant 3', 'Dependant 3');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (25, 7, 'Dependant 4', 'Dependant 4');
INSERT INTO public.dependants (id, employee_id, name, relationship) VALUES (26, 7, 'Dependant 5', 'Dependant 5');


--
-- Data for Name: medical_records; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.medical_records (id, employee_id, visit_date, description, amount, dependant_id) VALUES (5, 6, '2026-03-10 00:00:00', 'medical checkup', 1500000, NULL);
INSERT INTO public.medical_records (id, employee_id, visit_date, description, amount, dependant_id) VALUES (6, 7, '2026-03-10 00:00:00', 'General Checkup', 2000000, NULL);


--
-- Data for Name: salary_deductions; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.session (sid, sess, expire) VALUES ('94KUzQm2IE7pgScbsL1nJUBXUtNIzoSF', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:57:21.364Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-04-09 12:57:22');
INSERT INTO public.session (sid, sess, expire) VALUES ('vgGMI_srA0rb8aX9w8bxWfYWXDvXta-b', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:57:21.407Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-04-09 12:57:22');
INSERT INTO public.session (sid, sess, expire) VALUES ('0X3nayuk11BkTzT1vDmRsQZIY2aHpoE-', '{"cookie":{"originalMaxAge":2591999999,"expires":"2026-05-08T11:58:52.077Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-05-08 11:58:53');
INSERT INTO public.session (sid, sess, expire) VALUES ('-UlY1OEAKz5USCIY3WlH1ChLJxBX3VKQ', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-11T12:46:27.428Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-04-11 12:46:28');
INSERT INTO public.session (sid, sess, expire) VALUES ('fimHcLz-XRImStrC-yKORvvebd31wlPI', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:57:47.007Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}', '2026-04-09 12:57:48');
INSERT INTO public.session (sid, sess, expire) VALUES ('opL3rrFtH0bbdv-QhUmVXA7yMGBkyIxz', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:44:04.606Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}', '2026-04-09 12:44:05');
INSERT INTO public.session (sid, sess, expire) VALUES ('4hWI0Kc-_h9QmCt4-Sy8GLntNcX8XYKX', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:57:21.375Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-04-09 12:57:22');
INSERT INTO public.session (sid, sess, expire) VALUES ('ECehA4qobQstBc7Ij5bH7rP9D7UfETIb', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T12:42:28.006Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"}}', '2026-04-09 12:42:29');
INSERT INTO public.session (sid, sess, expire) VALUES ('IbGVxh4Yxz64rvHHfyax0zFChxGX6Ru6', '{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-11T12:47:16.202Z","secure":false,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}', '2026-04-11 12:47:17');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users (id, username, password, name, role, require_password_change, medical_threshold, security_question, security_answer, deducted_amount, previous_password, email, threshold_notified) VALUES (7, 'fkouakou', '9aeae3b5af3c641fa76e87318c73992368b7f1a26768960929319f99fb9a7209c00366520e06dcda517097041141806fb5524d3cfe597879834202a3c36f10a2', 'Felix Kouakou', 'employee', true, 1100000, NULL, NULL, 0, NULL, 'fkouakou@securiport.com', true);
INSERT INTO public.users (id, username, password, name, role, require_password_change, medical_threshold, security_question, security_answer, deducted_amount, previous_password, email, threshold_notified) VALUES (1, 'admin', '8d51cc9ac30fde42a12c55f92c8c60212490f9aa1737a7bbaeca9f342fd6099fb5feab25a4e2df0cf16ec270dfd5ba69f3b3602c6e5e21ccad24c8e4cea6de2b', 'System Administrator', 'admin', false, 0, NULL, NULL, 0, NULL, NULL, false);
INSERT INTO public.users (id, username, password, name, role, require_password_change, medical_threshold, security_question, security_answer, deducted_amount, previous_password, email, threshold_notified) VALUES (6, 'pdumbuya', '9aeae3b5af3c641fa76e87318c73992368b7f1a26768960929319f99fb9a7209c00366520e06dcda517097041141806fb5524d3cfe597879834202a3c36f10a2', 'Patrick Dumbuya', 'employee', true, 1100000, NULL, NULL, 0, NULL, 'pdumbuya@securiport.com', true);


--
-- Name: dependants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.dependants_id_seq', 26, true);


--
-- Name: medical_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_records_id_seq', 6, true);


--
-- Name: salary_deductions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.salary_deductions_id_seq', 1, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: dependants dependants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dependants
    ADD CONSTRAINT dependants_pkey PRIMARY KEY (id);


--
-- Name: medical_records medical_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_pkey PRIMARY KEY (id);


--
-- Name: salary_deductions salary_deductions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salary_deductions
    ADD CONSTRAINT salary_deductions_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- Name: dependants dependants_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dependants
    ADD CONSTRAINT dependants_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- Name: medical_records medical_records_dependant_id_dependants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_dependant_id_dependants_id_fk FOREIGN KEY (dependant_id) REFERENCES public.dependants(id);


--
-- Name: medical_records medical_records_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- Name: salary_deductions salary_deductions_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.salary_deductions
    ADD CONSTRAINT salary_deductions_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict hXErSUZlK1CAgWqUPW5gN2BpZYSi5e2e7xVGDdFEh52ROZtNkR7Z6FdQ2JOJ4RL

