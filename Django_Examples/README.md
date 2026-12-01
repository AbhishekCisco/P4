# Django Examples

## Overview

This folder is a beginner-friendly Django project that introduces Django's MVT architecture and shows how a request reaches a function-based view through URL routing. The current example is intentionally scoped to the first working page; later topics such as class-based views, JSON APIs, and templates are not implemented yet.

## Learning Objectives

After working through this example, a learner should be able to:

- Explain Django's Model-View-Template (MVT) architecture.
- Distinguish a Django project from a Django application.
- Identify the purpose of Django's generated project files.
- Register an application and connect its URL configuration to the project.
- Create a function-based view that returns an HTTP response.
- Run the development server and open the page in a browser.

## Django at a Glance

Django is an open-source Python web framework. It includes URL routing, an ORM, database migrations, an admin site, authentication, templates, middleware, form validation, and security protections. Its built-in tools make it suitable for complete web applications; individual components can also be used to build APIs.

| Feature | Purpose |
|---|---|
| ORM | Work with database records through Python objects |
| Admin site | Manage application data through a built-in interface |
| Authentication | Provide users, login, permissions, and related functionality |
| URL routing | Map incoming paths to views |
| Template engine | Render dynamic HTML using Django Template Language |
| Middleware | Process requests and responses across the application |
| Migrations | Track and apply database schema changes |
| Security utilities | Help protect against common web vulnerabilities |

## Django MVT Architecture

| MVT component | Responsibility |
|---|---|
| Model | Represents data and database operations |
| View | Processes a request, applies application logic, and selects a response |
| Template | Presents data as HTML |

For example, when a browser requests `/`, the project URL configuration includes the `employees` URL configuration. That configuration selects `employees.views.home`, which returns an HTTP response to the browser. A later database-backed example could have the view retrieve records through a model and pass them to a template.

In traditional MVC terminology, Django's Model maps to Model, its Template is the presentation View, and Django's View together with URL routing takes on much of the Controller role.

## Django, Flask, and FastAPI

| Feature | Django | Flask | FastAPI |
|---|---|---|---|
| Typical role | Full-stack framework | Microframework | API framework |
| Architecture | MVT | Flexible | Flexible |
| ORM included | Yes | No | No |
| Admin interface included | Yes | No | No |
| HTML templates | Built-in | Jinja2 | Optional |
| Interactive API docs | Add-on for REST APIs | Add-on | Built-in |
| Common fit | Full-stack applications | Lightweight, customizable applications | REST APIs and microservices |

## Project Structure

```text
Django_Examples/
├── manage.py
├── db.sqlite3
├── employee_project/
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
└── employees/
    ├── apps.py
    ├── models.py
    ├── tests.py
    ├── urls.py
    └── views.py
```

| File | Responsibility |
|---|---|
| `manage.py` | Command-line utility for project tasks such as running the server |
| `employee_project/settings.py` | Project configuration, installed applications, middleware, and database settings |
| `employee_project/urls.py` | Top-level URL configuration |
| `employee_project/asgi.py` | ASGI entry point |
| `employee_project/wsgi.py` | WSGI entry point |
| `employees/` | Application package containing employee-specific code |
| `employees/urls.py` | Routes owned by the employees application |
| `employees/views.py` | Request-handling view functions |

A Django **project** contains the site-wide configuration and can include multiple **applications**. An application is a reusable module responsible for a specific area of functionality. This project has one application, `employees`.

## Setup

Run the following commands from this directory. The `startproject` and `startapp` commands are shown for learning; this workspace already contains the generated project and application, so do not rerun them over the existing files.

```bash
python3 --version
python3 -m venv venv
source venv/bin/activate
python -m pip install django
python -m django --version
```

On Windows, activate the environment with:

```powershell
venv\Scripts\activate
```

To create the same structure from an empty directory, the corresponding Django commands are:

```bash
django-admin startproject employee_project .
python manage.py startapp employees
```

The dot in `startproject employee_project .` creates the project package in the current directory. The application is registered in `employee_project/settings.py` by adding `'employees'` to `INSTALLED_APPS`.

## First Function-Based View

`employees/views.py` defines a function-based view (FBV). A view receives an HTTP request and returns an HTTP response:

```python
from django.http import HttpResponse


def home(request):
    return HttpResponse("Welcome to Django Application")
```

`employees/urls.py` maps the empty application path to that view:

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
]
```

The project URL configuration includes the application routes:

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('employees.urls')),
]
```

## Run the Application

From this directory, with the virtual environment activated:

```bash
python manage.py runserver
```

Open `http://127.0.0.1:8000/`. The page responds with `Welcome to Django Application`. If port 8000 is occupied, run `python manage.py runserver 8001` and open `http://127.0.0.1:8001/`.

The development server and the checked-in development settings are for learning only. Do not deploy them as-is; production settings need appropriate secret management, host configuration, and security review.