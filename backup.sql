--
-- PostgreSQL database dump
--

\restrict 5ZWRLCuNINaW12AY6DUDu4wMtf8K9zGnwy6v7XSfumAhj9nFPL0bCZ4ih74bbHk

-- Dumped from database version 16.12 (6d3029c)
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

--
-- Name: _system; Type: SCHEMA; Schema: -; Owner: neondb_owner
--

CREATE SCHEMA _system;


ALTER SCHEMA _system OWNER TO neondb_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: replit_database_migrations_v1; Type: TABLE; Schema: _system; Owner: neondb_owner
--

CREATE TABLE _system.replit_database_migrations_v1 (
    id bigint NOT NULL,
    build_id text NOT NULL,
    deployment_id text NOT NULL,
    statement_count bigint NOT NULL,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE _system.replit_database_migrations_v1 OWNER TO neondb_owner;

--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE; Schema: _system; Owner: neondb_owner
--

CREATE SEQUENCE _system.replit_database_migrations_v1_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE _system.replit_database_migrations_v1_id_seq OWNER TO neondb_owner;

--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE OWNED BY; Schema: _system; Owner: neondb_owner
--

ALTER SEQUENCE _system.replit_database_migrations_v1_id_seq OWNED BY _system.replit_database_migrations_v1.id;


--
-- Name: dependants; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.dependants (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    name text NOT NULL,
    relationship text NOT NULL
);


ALTER TABLE public.dependants OWNER TO neondb_owner;

--
-- Name: dependants_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.dependants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.dependants_id_seq OWNER TO neondb_owner;

--
-- Name: dependants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.dependants_id_seq OWNED BY public.dependants.id;


--
-- Name: medical_records; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.medical_records (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    visit_date timestamp without time zone DEFAULT now() NOT NULL,
    description text NOT NULL,
    amount integer NOT NULL,
    dependant_id integer
);


ALTER TABLE public.medical_records OWNER TO neondb_owner;

--
-- Name: medical_records_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.medical_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medical_records_id_seq OWNER TO neondb_owner;

--
-- Name: medical_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.medical_records_id_seq OWNED BY public.medical_records.id;


--
-- Name: salary_deductions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.salary_deductions (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    amount integer NOT NULL,
    deduction_month text NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.salary_deductions OWNER TO neondb_owner;

--
-- Name: salary_deductions_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.salary_deductions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.salary_deductions_id_seq OWNER TO neondb_owner;

--
-- Name: salary_deductions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.salary_deductions_id_seq OWNED BY public.salary_deductions.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


ALTER TABLE public.session OWNER TO neondb_owner;

--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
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


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: replit_database_migrations_v1 id; Type: DEFAULT; Schema: _system; Owner: neondb_owner
--

ALTER TABLE ONLY _system.replit_database_migrations_v1 ALTER COLUMN id SET DEFAULT nextval('_system.replit_database_migrations_v1_id_seq'::regclass);


--
-- Name: dependants id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.dependants ALTER COLUMN id SET DEFAULT nextval('public.dependants_id_seq'::regclass);


--
-- Name: medical_records id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.medical_records ALTER COLUMN id SET DEFAULT nextval('public.medical_records_id_seq'::regclass);


--
-- Name: salary_deductions id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.salary_deductions ALTER COLUMN id SET DEFAULT nextval('public.salary_deductions_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: replit_database_migrations_v1; Type: TABLE DATA; Schema: _system; Owner: neondb_owner
--

COPY _system.replit_database_migrations_v1 (id, build_id, deployment_id, statement_count, applied_at) FROM stdin;
1	05a37024-35bc-4615-9308-c50ee6044c4e	e5514bb8-19c9-42ae-b814-95f5d3050291	2	2026-02-23 13:34:30.840891+00
2	51287e5b-e464-46cc-a807-2a506f83e15c	e5514bb8-19c9-42ae-b814-95f5d3050291	5	2026-02-23 15:13:45.254125+00
3	c712ecb6-96a2-49e5-b5fc-7390e0e0f3a2	e5514bb8-19c9-42ae-b814-95f5d3050291	4	2026-02-23 16:12:41.410797+00
4	1c582586-2f2c-4d20-91b8-62f5cb388f4a	e5514bb8-19c9-42ae-b814-95f5d3050291	1	2026-02-24 02:40:44.792138+00
5	3b988687-0423-42dd-880f-bbb74ef28b3f	e5514bb8-19c9-42ae-b814-95f5d3050291	8	2026-03-05 08:32:34.354673+00
\.


--
-- Data for Name: dependants; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.dependants (id, employee_id, name, relationship) FROM stdin;
\.


--
-- Data for Name: medical_records; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.medical_records (id, employee_id, visit_date, description, amount, dependant_id) FROM stdin;
\.


--
-- Data for Name: salary_deductions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.salary_deductions (id, employee_id, amount, deduction_month, note, created_at) FROM stdin;
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.session (sid, sess, expire) FROM stdin;
gBy-7cbv9QdOGIrVHvTZp51H5KCGcVvM	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T13:34:47.047Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 13:34:48
sOu1qoLAwN2kgYjSCBPK8exzCLQccLsq	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:47:23.927Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:47:24
fxH-qeUYJcOJdL6e_19cnzSchaXpQfid	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:47:45.304Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:47:46
1ry_E9raa_bIOiVU9WkZHTZHURQ__I7G	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T15:39:15.118Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 15:39:16
1dr1dA-66AYl6cMczPzwfB22r8N-rZZX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T11:15:48.860Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 11:15:49
tEUGH5Nd8kt4FWjWgVxtEnZZImrhdyb_	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T10:39:14.140Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 10:39:15
RTIMF3lzwihdo54rxOUW73K_lzGettL3	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:58:49.156Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:58:50
FkfmzhsYhv685fRnogoVgfNmcNjwhq0s	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:58:51.193Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:58:52
RfDT7IzHnu11rlQl62SJXy2lRJ1i3ZnE	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:20:42.042Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:20:43
HpLcDqiFjZRl1RI4A6GWS8pqVCCDT0K7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T14:04:00.923Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 14:04:01
14w40J8iiAaxmA2CohGwW0ehWvmtgAtE	{"cookie":{"originalMaxAge":2591999999,"expires":"2026-03-26T09:21:31.126Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 09:21:32
VVgjrOPtZBj5Iy6BvRRNXcf68SXa5iW7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T16:14:54.139Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 16:14:55
myXG_WA9_My0udc91uQMy1wN-WY8U8_2	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T14:04:04.004Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 14:04:05
Aq_phv7nqo-XUBH6RnAOWAGIC1wYrpZW	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T15:14:02.908Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 15:14:03
UW89mNqFwxMtIo1umg4N8ztTcdBwS2ui	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T16:20:32.914Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 16:20:33
HTQvXlX06opmEzcCrsFa5gqWUALv3tY5	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T13:57:43.879Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 13:57:44
CWuCdYEpRhzVMuchui5kJPOMPTXcpnjd	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T13:57:48.498Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 13:57:49
o7rYMYWZjxzYznFOBw_b6Et7MFR1C_E8	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:20:54.260Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:20:55
O-p8AtvVFeUs98-rM4CigyuizYeF4ohE	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:06:56.313Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:06:57
A5zgtzwEX0XjqvWkApmqypxYErKnv-XB	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:06:58.729Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:06:59
rF7GC2WOxQni3FzC4kHFvhEYX4SSpMiY	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:21:11.735Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:21:12
BpEaiEKSwh3VMCFwDpHh6NuuZQi-l1Ce	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:23:03.156Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:23:04
qqmba-frTzvWVcUdPSnqchrjhsAgp0bX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:23:06.228Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:23:07
TMJ-J8uWxwTWLVkbhTncDaJyJ1ykod7v	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T18:05:47.280Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 18:05:48
3vsqgyJVmD3EdS28ozav8_S-yChzc9kP	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T19:05:09.618Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 19:05:10
t572SGSF9h8Jr9vlsFFrprRZ89kO3Qqh	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T19:30:12.469Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 19:30:13
1Q9hW_UJ-oxvIRat2CdNRlGgBBqPGQwt	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T19:53:11.386Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 19:53:12
qo6frNqWI68uWwqkGwQFmjYH21N8IQQf	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T20:31:45.721Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 20:31:46
6zIjeX43OzI8UDAPpkeoeq2jPB1rulgk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T14:39:17.591Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 14:39:18
d0WUU448CxjVHEtD3LxayH5G_M4jjd79	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T22:34:51.587Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 22:34:52
S81y-Afjs8yZ_fHmSz_VVQADJCbuTqOi	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-25T23:17:33.135Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-25 23:17:34
x57ZAHuDZapZU-ot3mLyyLbyBNpzzQp3	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T00:10:06.962Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 00:10:07
OU_iB-ZyLi3FqIHAGDpqE6Ljg4oods3P	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T00:57:40.316Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 00:57:41
88lj4tAA5wu0Zuu57u6vRRmB63wO-rhl	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:12:32.001Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:12:33
2xePpQhTJY0Rgb1Nf69CzcSJx0g1BUcF	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:12:34.265Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:12:35
HjiP2bv1xMHp14q_aO5guOxS40-r-iOL	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:15:02.515Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:15:03
4pT6M17nlmp5O7CQVAjGoE6WWO9M7WGk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T02:42:42.811Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 02:42:43
ECzaugaM2cV9TLQ7K8ml5ESfnR_y27TJ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:15:07.193Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:15:08
XiBqin6nQzG8XPnGI3REqOYZVt4QK8D7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T21:29:52.731Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 21:29:53
Zys4MkB3HtlpLZMq_2mvV7mGWpmMbCpw	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T12:46:31.256Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 12:46:32
DPPohyPrb2Km0MuIeK9xenTql1n-Lcn6	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T23:42:30.191Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 23:42:31
XH70HWawbwKwA1HqfWWfhP6gfoEwn71g	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:40:37.584Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:40:38
0xZzyTt_jzytwmI9IYvAoLGFQq8tI3ux	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:54:55.084Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:54:56
28PsGSH9N85Hc5jaSVBaWS4wJ5gN1aRK	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T00:00:43.263Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 00:00:44
nzC6QJ4cu-IDSjpchuXMsIiJWgegWvz4	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T14:29:22.478Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 14:29:23
kVC0TKsbmg8Sb3WRn9dmrAk-a9QglSXo	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:16:18.718Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}	2026-03-26 03:16:19
WNxvdvj_Iy2QZCMfESyGG_1ffg8CmQQN	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T03:31:49.901Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 03:31:50
Fmjv7VAdynfI8O57Hy0fAXmVeSmRMFxp	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T13:04:46.332Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 13:04:47
SSwBb2mueto31vwdHYDnQ7Exa9DUktdF	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T17:18:38.077Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}	2026-03-28 17:18:39
0h7ciEFBf3ZHp4VO4-jjmPUlWxztQllw	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T13:30:55.619Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 13:30:56
XNIQAWp6IO8eFYfe9h8u9GpQLuJMshDG	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T19:45:43.459Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 19:45:44
_BSnl-dF7BbFsc7s35FatUkfnk8fsEIN	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T14:54:21.968Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 14:54:22
rEWnM_QorLn7bknbvxvsFav77n2nDOEJ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T17:55:54.310Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 17:55:55
hlqBDiK9RHYcSzfFq6Mgo6GQdbdML_3o	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T04:08:43.712Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 04:08:44
zqxjI5kc9B38daRmlIsisGiWbTxEHUda	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T07:21:12.015Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 07:21:13
yd7ZkhnW-0baljo9FGw7vISdA81Lap0E	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T04:09:07.085Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 04:09:08
koD5ypZfni8Eh_NThZX1knQzHwq0Mb_e	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T04:41:09.473Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 04:41:10
_qOWHQOaOhpV5veoQcdtU4fRBvbMcOY8	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T06:43:31.024Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 06:43:32
Ynl_nMf2B4qdv_1Qo1vFwruhW-58j0Vf	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T08:39:06.744Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 08:39:07
2tv0onDmteKRyX3m_uu98_3zeySFpaxm	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T13:56:05.174Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 13:56:06
jLI2EMuk4TGsg49W6uK3Ol79qkSp72CI	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T14:20:14.236Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 14:20:15
LHo6IHtEbQLb7OUwyF6qZeNKwlH3f3L2	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T15:04:26.674Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 15:04:27
RaPi3H_3HP_dc7RFfu6j-36-GbbPbXmw	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T15:04:27.672Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 15:04:28
MVQzgdiy8DezVcMO72UpbD7L7wo2FS-W	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T18:00:32.444Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 18:00:33
ASk6SCr1er9j6YRCO1SVXND1qPhG14Eu	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T18:19:34.683Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 18:19:35
HAPNnmClzXpe2XFH0rdogpy43kKiOoA7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T10:40:27.910Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 10:40:28
d3x_SE2GuBw4WUdz__cPmjrfEZEfVZqS	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T10:42:17.885Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 10:42:18
mjuVlknybfNdtdAiBkgQUZi-fWTaNTbr	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-26T08:44:32.630Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-26 08:44:33
Sinxwnbf1sUfoB5YMplZoHKTyNPQvJG2	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T08:57:34.238Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 08:57:35
0j2KqSh16QKKshIJG9Vu4ca-VLqJAMxJ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T11:05:18.611Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 11:05:19
tpjjA5yFQGB2IM8iB_vQBkIlqKS9WXfn	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T11:30:05.671Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 11:30:06
X363CS5wtCxSS3Q-OM1oSudZjURFdsm4	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T11:55:31.184Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 11:55:32
mljsmSm-ACv-jopv8PwEN-4q8Wvcv9nR	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T11:55:30.948Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 11:55:31
zWMBBlKc8T3a5gQxd8TlUlg0tfaSCa3q	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T11:55:48.204Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 11:55:49
_IXSXrlv0_qGBIbTy_2orDyUJJqqiqhp	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T15:25:25.115Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 15:25:26
VqM0wWf2_uJp1m2UAJmCVcKUGdfcNDEX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T16:28:58.163Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 16:28:59
FBRrF8nuOoBobUDSE9IKQ8sfAbnqC0Cx	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-27T17:24:51.799Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-27 17:24:52
disej1pFrO-FcJiKhfvKJnKBRmF06af_	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T09:08:50.192Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 09:08:51
AkW_srePVGlzJV4fiLjCgWECLQ3YtegW	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T14:03:05.792Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 14:03:06
uNy8658_wBzCNHTivwZaHnSfDBhgW8ln	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T10:30:52.339Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 10:30:53
IM16C_dPVRUKtvf9oXEI9Pd4YnnZafKB	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T11:29:07.355Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 11:29:08
1MG9Gs2TjNb9bTFWLtIuKhub_vJmb8gx	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T12:26:02.989Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 12:26:03
_qxJmU3A72c6-2Thy4YTGeBYAE-7Wo0w	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T12:54:36.544Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 12:54:37
ETKuhFeA3V1cjyTNV6cH836u1IxuNvRf	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T12:54:36.238Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 12:54:37
_i0YIX18iT-92dtAUlDbtj--wb7_B3bN	{"cookie":{"originalMaxAge":2591999999,"expires":"2026-04-07T12:21:45.778Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}	2026-04-07 12:21:46
92-zYz0LLrh5czLhJAvSvN-5kYJhYDfI	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T06:59:20.306Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 06:59:21
G7ysJmyZGzYR1Ebf-BHsqMCo4OFgvkX7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T07:28:47.340Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 07:28:48
qzjhGOZI3NY64qWR77kkJ_nIZBfYr8Tp	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T13:53:27.360Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 13:53:28
SCKaVjrPLyaaUp2E68SlkjbMrK7MPqgR	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T14:25:40.023Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 14:25:41
XGImwJUeHYwjumKnqEnqeiksVWAFUNUH	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T16:53:37.536Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 16:53:38
BMSUmq9q5SO1BGcl8Tpv4xyNqtIZ1SKt	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T17:18:37.205Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 17:18:38
Q05z_e9_LUoy6Cuylaz4qDcnLZp_ytVp	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T17:55:51.496Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 17:55:52
9WM0cFv2IlOzSjAohKyIM3uzqNM2KQJ9	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T18:42:40.088Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 18:42:41
PZ5mYx8WpORIVfNnYmL_VdqfaRqBF9tx	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T20:30:22.258Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 20:30:23
ShTKvK_FpQ2eqQjtSloJ2376CuJFOeBX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T20:58:09.066Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 20:58:10
3DirTmJyX4xmM845ktvqELDZDfKfxi9u	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T21:42:56.397Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 21:42:57
36ZnbP6h1OKAOtTnL01KWAhEhGMpu89V	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T23:13:54.483Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 23:13:55
Zk0jIfGXglawpRr-q68_8r7ZDl8oKm-s	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-28T23:29:25.553Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-28 23:29:26
rfi0gZ7YFYVrlHt09eLcdYDqBhEZdn0R	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T08:52:55.800Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 08:52:56
lVmlWgtaebKluYTzVTKvliqhQf6UojbC	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T09:12:47.607Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 09:12:48
Ns8CAi3mXh-5Yhe97-Ceal8Y80UULiRm	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T10:01:52.544Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 10:01:53
tbCX9NWoVl8CeQLnb-L5ZZ6KpM9A1Lp-	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T10:58:39.760Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 10:58:40
lW0KRBvpyC35ycNlEPX8avlytvCEl9zA	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T11:59:02.777Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 11:59:03
8wj3-6UUICWdf7CObsic3gavV8Bg8Rt6	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T12:18:19.006Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 12:18:20
Kwyz2EK9ZOI_6G5zYW8Lh0jzZPnimJCg	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T12:41:11.572Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 12:41:12
QBRBWSZOYwR2o_b4VGaAEFFmrDw6dyjD	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T14:10:56.908Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 14:10:57
cvnJ2v5kQ8FTcPp558LE5-3zv4PLm9e0	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T15:35:46.275Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 15:35:47
Eau9r02DMzoiEVDgWQlrz2Xix4eGrVSo	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T18:30:55.370Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 18:30:56
chCMdW9J_7VyKe24p23xwIIcsARjKeR5	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T19:04:25.304Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 19:04:26
o86XKYm2l7bYkJIprl0dDzETtmuh8lyW	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T20:11:02.251Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 20:11:03
xNoaAwOC3h_qsJlK_K7w-z22hPPBwrlQ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T00:30:33.475Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 00:30:34
ZvFBXoLYiwnst2BDzZav3tEP57uvMBpj	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T01:44:56.248Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 01:44:57
IsBW-KU6UMbtS2CbDSF1mWgAM5PbMf1P	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T02:15:54.097Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 02:15:55
-yZBjuyS6dR26Rb0Zc_AQlN9PVlD_y2W	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T07:31:10.661Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 07:31:11
H42_xbaHif4rF1t8_nxiv67Yc5uOqxzV	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T16:44:21.140Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 16:44:22
IvsVprReYrPv4ilmkQLSB0wQHcGE_vNT	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T12:18:50.739Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 12:18:51
nbG0TxtBzjwAsWOvhkCXBHKGHYadaetb	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T08:42:24.788Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 08:42:25
_CBrLbYM5Z5zYOhz1SfaHyUocycAe_80	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T10:00:14.603Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 10:00:15
weRwG2SaUMIFihplqMOdc1jo3jN156rK	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T10:51:33.762Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 10:51:34
rJobmWv32RdMwVX23TQ7i53AZPmHiRrH	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T11:19:57.509Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 11:19:58
fwD3mY1o_6YkyFOwau3wl23aMRzmnMi-	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-29T20:11:37.758Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-29 20:11:38
cVSMJJmr9rSjLPaSJW4X9ZLhSOy25h_w	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-30T11:51:02.647Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-30 11:51:03
ZfZpNR2uQ2WVUVumc7YE0XncEttuWlAG	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-31T10:00:46.398Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-31 10:00:47
tPLifXr9e1Z09BLeIzbd8JufLrXu711u	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T12:53:09.932Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 12:53:10
jgNmaOpgiK-GPVG36hvkeIW02ALBktLW	{"cookie":{"originalMaxAge":2591999999,"expires":"2026-04-09T18:19:20.903Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"},"passport":{"user":1}}	2026-04-09 18:19:21
K-DgWxcIlnPJscst9iXoYg1viBLwlVTT	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T13:51:58.901Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 13:51:59
zbwCJ8rPGWHT2IKhe4Uuaoz7O81c4RwX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T14:53:10.761Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 14:53:11
HKGPMkfpyzcIkfUYM6GvX6qfzWXTGiFD	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-31T10:52:46.207Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-31 10:52:47
5U6J5K_0ME6kMDg1_AkaYVWAkGeP_u84	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-31T11:58:02.656Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-31 11:58:03
36K4xKK6kbySl797ng2TZb7QpbvaRvOX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-31T13:26:35.336Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-31 13:26:36
JlUe7l5RURxgiidjNS7kRDXV-PSadBts	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T12:24:52.041Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 12:24:53
ngC5YQGa1OVr7mqZFTvU8hSDZh7LWnTB	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T06:01:48.180Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 06:01:49
7_Sd48dwwHL3Ek5Dz2NsTpYLEZDmGL48	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-03-31T15:13:26.263Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-03-31 15:13:27
hxjdhkgPwL8pYIRKA9U8cOvG2Q3S6TAV	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T05:51:58.612Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 05:51:59
0MlVsbSguDQOty-ndZ2jWtpLoCBF-nTZ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T14:30:12.165Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 14:30:13
vWLONwxcS8QcOv08hzk0TkD9LG8rBH9s	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T14:54:33.503Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 14:54:34
y3ZfVyRtE4BPuSU7fsR7w_J_32q6dhPg	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T09:43:02.434Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 09:43:03
pXhnhIue1QSk5-fpxc-HbLAKAmGFBI_b	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-01T10:27:38.573Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-01 10:27:39
xq61eL2hfVt-L38NxfkNMD5rf-yuVv1-	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T18:15:09.191Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 18:15:10
nSF0uhkW8FqgIMjirAIDZJHZyl7z7Wfv	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T06:27:46.947Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 06:27:47
yXYj_B7PuGlXUBzgdik8krGsMMI1ZLDc	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T08:31:14.498Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 08:31:15
wGJM54Blu3zp2OjzqRkAY7kwAmJv-5ZY	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T08:54:46.446Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 08:54:47
fi87NRjjDPlP6A-sQYvQ8Jlnd502H2K4	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T09:23:25.615Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 09:23:26
Wyqu-X89ohfelcPVQjSeRSGaZjko2Jqy	{"cookie":{"originalMaxAge":2591999999,"expires":"2026-04-02T09:46:57.119Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 09:46:58
9KarU9wymgy-uwGyEvmlViJKSUZi6inU	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T10:14:44.020Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 10:14:45
T6BMTs03Txf4Knpd90khVkXq1cpRShd4	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T11:28:53.713Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 11:28:54
T0XsTO-CMJB10KORCsPtC5srsI9mQdsk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T12:51:18.750Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 12:51:19
7GtGWEh1UBpi1fFEo-t4b-h2DyykvF4X	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T13:10:47.749Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 13:10:48
XvsqDdSUVGJXicN5_qd_Xy8E4nnWxNRv	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T15:15:57.597Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 15:15:58
7C-IYVGVdMytEeKhq7jisICapL3uBdwR	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T16:05:05.390Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 16:05:06
R2peL3KCFpUvHMU_hbNI9g8ZFwYf5qT8	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T19:12:09.136Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 19:12:10
9Kjf-wAPthX1YziV_TCMLKsD3k2WN2T0	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-02T21:08:34.510Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-02 21:08:35
dFNSozCp1E9HGo5MJPRKIl8O1e_Z1AC5	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T04:55:33.762Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 04:55:34
8wgtoLAs2_rvBKAl6ZYZeGlcHOEOXA8h	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T05:52:54.601Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 05:52:55
NqvWGJGZXMXfaXs2DotGJKYsX7092Z1k	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T06:39:29.010Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 06:39:30
6-6iJZex5BDhJ7kne5HdEcJGwdFDU9i3	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T07:22:31.815Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 07:22:32
d8jojfXoAyFcDqFET7m52OsU1fPRahLE	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T08:15:35.206Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 08:15:36
HihZGWhP2KsXoBSlRyNzgjbetJRkyj5u	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T09:22:26.014Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 09:22:27
PZe6ZVodsBy0uSxR7tao06zjJaxtbJ6v	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-03T10:36:48.560Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-03 10:36:49
jw5L6EJd2nGieih-ZjOq0cdDRPsm_o8s	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T05:51:29.693Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 05:51:30
uQNTIqDzglmEQG-JqY6aXAiLKAKHWig0	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T06:13:00.564Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 06:13:01
kHKD7LCSch4lRXEYO3SFA3wU25DweWPH	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T07:51:45.969Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 07:51:46
xWNST81JjxEQ5fDKKcVu24LXxFinG4x4	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T08:31:04.348Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 08:31:05
TM3qUru-9G4qW83ni4wdh_mhuHhGlF8O	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T19:15:29.484Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 19:15:30
cufAZPO3sXZix4xdEGEg05bp5f1HuqrN	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T19:36:11.991Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 19:36:12
lmhY8bvj7qhtcCqu6szGJvmLEMDjpKIL	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T09:19:40.870Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 09:19:41
axiWaVWg7Mcv_ex09Izv0M66sh8QBjjk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T08:33:11.913Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 08:33:12
ahsUUN0f39vxd6bKnV93B9eVUd2loIGj	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T09:20:15.086Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 09:20:16
y_FIimLFZHfpzdMQmQ281qzPH1Rf73Y_	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T09:44:50.539Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 09:44:51
m5Jb6kzSLdx18_tkBj1cyVPgwX1Ywvhy	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T10:39:50.186Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 10:39:51
TqE4GL84RQJMeT-RmWfqcujZaGTe2CPQ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T11:05:04.331Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 11:05:05
rPZzuN54izmq9RZw8hdChpqiPATDolzs	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T09:06:16.153Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 09:06:17
98HjT2rUy9npk7xl17hrcNh8uaxfPlL6	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T09:38:13.780Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 09:38:14
xD8HS_CvyCkUI9Ny8HKaziYbIlepcHQg	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T10:19:43.673Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 10:19:44
UNUH5HgcJLC_poW1GnvdP6IeA9g4iu_7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T10:54:16.945Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 10:54:17
8XrFA2G0nLQd29LfrTvYh0UXUKuRV5JP	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T11:59:37.264Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 11:59:38
F2vL7U0H1nDCO21jax52fnSg-zIGDTxo	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T12:05:13.451Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 12:05:14
jVWbs3J24QR5dSfjsYH1IA9cGGwrW6tI	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T12:05:13.669Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 12:05:14
aTv7dEFLIdjwXWmXfq9pVEeO8FMhdmTJ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T13:16:55.052Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 13:16:56
i3rL-D4L0AOdf_a5dwct3EaQbpVknNiP	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T14:05:09.170Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 14:05:10
gYBcla4z8DeNwyP5n2TkK80ms_HZ4Ka2	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T15:04:59.444Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 15:05:00
mEW52Zsmx2s8T8gmZ_D1FyR2sbbMsJAO	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T15:56:43.044Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 15:56:44
JmW-9Pft6g1Ab66L4bbjGxXipyQ0A1tO	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T16:43:52.247Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 16:43:53
9iUil28rP3OJQQJ7OwoCgEMGN6sVZJly	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T17:43:23.851Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 17:43:24
yOJVRBIJAZZRxgGnkUq0to3mIbl__vWA	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T20:23:21.714Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 20:23:22
eDYpTi7RfLz-fGd5BIhDkAoc4jIManCl	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-04T21:44:29.984Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-04 21:44:30
tuLD0mH4AZd9xQ2ZScLqtH_CwNd5teEQ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T10:26:21.534Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 10:26:22
uc-k_iYRziLl1hKw2rlKizufjzTnz3pe	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T11:52:26.090Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 11:52:27
z_13pYREh6x_UHfm1PPl30HfCncmp32v	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T11:52:26.164Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 11:52:27
kUz5HLkCebRf7tWowTMfBhxOSde8spX7	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T11:59:44.085Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 11:59:45
d2NCGEls7yg1Z9aWEz1hKB9_XH_ABXNb	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T11:59:43.906Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 11:59:44
4_QzztucdUKkCCtj5IHstdqOXDQDFsYX	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T12:02:17.123Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 12:02:18
fCnLdoqO-iWQIUx35o2PZdI9tHvW4Qoa	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T12:02:21.112Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 12:02:22
WwwmE4ewzqsCRBYZSka45LFQXdgmKAEa	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T19:02:51.595Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 19:02:52
2UkOLFuCY4ALCW0su0XTxAiyq5iSkOKf	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T09:19:48.520Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 09:19:49
Kn6Z-Zinw9wwYh_5tHmssekABmO61qqY	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T13:34:35.890Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 13:34:36
NkPKQ9oiwb-cmhHXSPdY-gDrdufrII8I	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T12:03:18.314Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 12:03:19
Xi6kT1db7lwVw68FPuBMkxdaXXIt4WSF	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-06T11:32:29.297Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-06 11:32:30
2HMp51TUIuTbzdWtyrOtOf5bd9Zz6rnV	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T09:03:02.006Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 09:03:03
uVKMJLvLDyYn4OAbEMBiqzRj5iIh0Kk8	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-05T12:03:50.194Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-05 12:03:51
3Hz1UQ2dDmkH0gFaCQZ_T-sUtfBw5SQR	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T11:40:21.290Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 11:40:22
sAkHhqjQ6KLn0byyV6VFoksqKk5MIuRH	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T12:21:44.590Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 12:21:45
iozOd-45JOoISVNvrbMgKJsIAI0_NhSo	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T13:33:28.417Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 13:33:29
rsl5H1SkW8NHkQQaaD36Mo_4_367nwbj	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T14:50:03.922Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 14:50:04
UCwWBwc0iTJiFNnY5kRCbj9Kic0kMhKk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T15:43:04.752Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 15:43:05
YrjUdOjJ2ZFxLYe-URWkKnGQNZQOjO_O	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T16:12:08.700Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 16:12:09
p4NqYLb8AdwudLuqMBJcPgEKaepdMwHK	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T16:59:49.568Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 16:59:50
1yQVFLnL12JPrDetLLFqdtAW3Z_OqTqQ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T17:44:30.715Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 17:44:31
uWL_zrSNPc_dduGd-sx96FdHFgHMe16F	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T18:37:57.607Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 18:37:58
HoCegRXGbFmud7BfCDxU8UUacSoYSi3g	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T21:27:23.032Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 21:27:24
0KWfBatexNsXGR2Ez3yPKZ-QVOa_Saji	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-07T22:17:39.035Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-07 22:17:40
0-blnbpaVww7cxJnlXbaoHONJTC8iLOE	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-08T05:50:34.297Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-08 05:50:35
axCgSzKPHiaq0xbcOcc5SZLilYZWZ3tA	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-08T07:49:22.756Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-08 07:49:23
OLbtq821Hoe0cpau1fG4MNU_eo5ezbKK	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-08T09:41:28.931Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-08 09:41:29
4x40oo4RILaFZDurJFHGxENPfrYJnN2N	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-08T11:00:35.860Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-08 11:00:36
R94lT8j9VpCGwwZQkHfl0mCJ6E6kCK6D	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T06:42:41.722Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 06:42:42
x8Rj898jx-U-p6AY6nGKMFXo3Kh2zm4g	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T08:03:31.852Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 08:03:32
K6t_tWksLTcaEYzQ4A0V23Cd5M2NIHl2	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T09:14:44.592Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 09:14:45
3zzuEJDq06-JzyRq8CDubFO4v0t5e4fC	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T10:12:00.416Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 10:12:01
YzXgSdJ6o_sMXOy1jSCSKOuPJi3lasdv	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T13:14:43.182Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 13:14:44
CIPrUKT1DNPqlpK5pPpem2s5oGiWgNR3	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T14:05:48.325Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 14:05:49
KlB8h-fT8j3Z-bRuUYNqhz6Fs8FfNuXJ	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T15:33:30.101Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 15:33:31
9RQVqGgOUN5_eQh8F8VDSpopghRMxCv3	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T17:35:38.639Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 17:35:39
NgoyxibfZKjFdWzNLTIyLULPok-cVbrk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T17:55:16.893Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 17:55:17
AavDGebfPFG3uhrHn3YGbgFz34VmhpVk	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T18:19:19.773Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 18:19:20
vm2paBFee1HyBTZA5HpT2OCFHU67V8Oq	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T20:22:04.065Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 20:22:05
9TbO0ZBIqU60OlpxK9CpTVzWVBZ03Gri	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T23:27:39.564Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 23:27:40
fbirVmD0HLxEHyqkffKKaE0LDAe3_yX8	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T23:46:09.638Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 23:46:10
_SP9Cdo29KEmdvKYFZ-1Rd7wV69RAolW	{"cookie":{"originalMaxAge":2592000000,"expires":"2026-04-09T13:30:50.987Z","secure":true,"httpOnly":true,"path":"/","sameSite":"lax"}}	2026-04-09 13:30:51
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, username, password, name, role, require_password_change, medical_threshold, security_question, security_answer, deducted_amount, previous_password, email, threshold_notified) FROM stdin;
1	admin	6fe2adcf5e8d022a0193e974cb8063df52ad2760779d7d87c89da95461667adcd1838275a4104394913d9da98fe50c34d3e959450ae7a5d828bb3e80bfd12bdf	System Administrator	admin	f	0	\N	\N	0	\N	\N	f
\.


--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE SET; Schema: _system; Owner: neondb_owner
--

SELECT pg_catalog.setval('_system.replit_database_migrations_v1_id_seq', 5, true);


--
-- Name: dependants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.dependants_id_seq', 58, true);


--
-- Name: medical_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.medical_records_id_seq', 18, true);


--
-- Name: salary_deductions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.salary_deductions_id_seq', 7, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.users_id_seq', 18, true);


--
-- Name: replit_database_migrations_v1 replit_database_migrations_v1_pkey; Type: CONSTRAINT; Schema: _system; Owner: neondb_owner
--

ALTER TABLE ONLY _system.replit_database_migrations_v1
    ADD CONSTRAINT replit_database_migrations_v1_pkey PRIMARY KEY (id);


--
-- Name: dependants dependants_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.dependants
    ADD CONSTRAINT dependants_pkey PRIMARY KEY (id);


--
-- Name: medical_records medical_records_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_pkey PRIMARY KEY (id);


--
-- Name: salary_deductions salary_deductions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.salary_deductions
    ADD CONSTRAINT salary_deductions_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: idx_replit_database_migrations_v1_build_id; Type: INDEX; Schema: _system; Owner: neondb_owner
--

CREATE UNIQUE INDEX idx_replit_database_migrations_v1_build_id ON _system.replit_database_migrations_v1 USING btree (build_id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- Name: dependants dependants_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.dependants
    ADD CONSTRAINT dependants_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- Name: medical_records medical_records_dependant_id_dependants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_dependant_id_dependants_id_fk FOREIGN KEY (dependant_id) REFERENCES public.dependants(id);


--
-- Name: medical_records medical_records_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- Name: salary_deductions salary_deductions_employee_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.salary_deductions
    ADD CONSTRAINT salary_deductions_employee_id_users_id_fk FOREIGN KEY (employee_id) REFERENCES public.users(id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

\unrestrict 5ZWRLCuNINaW12AY6DUDu4wMtf8K9zGnwy6v7XSfumAhj9nFPL0bCZ4ih74bbHk

